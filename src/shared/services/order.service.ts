import {
  newOrderSchema,
  TCartItemModel,
  TOrderCreateInput,
  TOrderModel,
  TOrderUpdateInput,
  TProductModel,
} from '@src/shared/domain/models';
import {
  IAddressService,
  ICartService,
  IOrderItemService,
  IOrderService,
  IProductService,
} from './interface';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { IOrderRepository } from '@src/shared/database/repositories/interfaces';
import { BadRequest, Errors } from '@src/shared/utils/errors';
import { Session } from '@src/shared/domain/interfaces';
import { OrderStatus } from '../domain/enums';
import { DatabaseUtilsHelper } from '../utils/database';

@injectable()
export class OrderService implements IOrderService {
  constructor(
    @inject(TYPES.repositories.ORDER_REPOSITORY) private readonly orderRepository: IOrderRepository,
    @inject(TYPES.services.ORDER_ITEM_SERVICE)
    private readonly orderItemService: IOrderItemService,
    @inject(TYPES.services.ADDRESS_SERVICE) private readonly addressService: IAddressService,
    @inject(TYPES.services.CART_SERVICE) private readonly cartService: ICartService,
    @inject(TYPES.services.PRODUCT_SERVICE) private readonly productService: IProductService
  ) {}

  public async createOrder(session: Session, orderData: TOrderCreateInput): Promise<void> {
    if (!session.userId) throw new BadRequest(Errors.INVALID_PARAMS);

    this.validateOrderData(orderData, { needAllFields: true });

    const cartData = await this.cartService.getCart(session);

    if (!cartData || !cartData.cartItems?.length) throw new BadRequest(Errors.CART_IS_EMPTY);

    const products = await this.productService.getProductsByIds(
      session,
      cartData.cartItems.map((item: TCartItemModel) => item.productId)
    );

    if (!products.length) throw new BadRequest(Errors.PRODUCT_NOT_FOUND);

    const address = await this.addressService.getById(session, orderData.addressId);
    if (!address) throw new BadRequest(Errors.ADDRESS_NOT_FOUND);

    const totalAmount = cartData.cartItems.reduce((total: number, item: TCartItemModel) => {
      const productItemValue = Number(
        products.find((product) => product.id === item.productId)?.price
      );

      const itemTotalAmount = item.quantity * productItemValue;

      return total + itemTotalAmount;
    }, 0);

    const { id: orderId } = await this.orderRepository.create(
      {
        userId: session.userId,
        deliveryAddress: address,
        // to do: ajustar para buscar valor do frete das configurações
        shippingCost: '10',
        status: OrderStatus.PENDING,
        totalAmount: String(totalAmount),
      },
      { selectData: true, selectAttributes: { id: true } }
    );

    const orderItemsData = await Promise.all(
      cartData.cartItems.map(async (cartItem) => {
        const { price: unitPrice } = products.find((product) => product.id === cartItem.productId);

        return {
          productId: cartItem.productId,
          orderId,
          quantity: cartItem.quantity,
          unitPrice,
        };
      })
    );

    await this.orderItemService.createOrderItemBulk(session, orderItemsData);
    await this.cartService.cleanCart(session);

    const productsDataInCart = cartData.cartItems.map((item) => ({
      productId: item.productId,
      amount: item.quantity,
    }));
    await this.adjustStock(session, productsDataInCart, products);
  }

  public async getOrderById(session: Session, orderId: string): Promise<Partial<TOrderModel>> {
    if (!session.userId || !orderId) throw new BadRequest(Errors.INVALID_PARAMS);

    const order = await this.orderRepository.selectOne(
      { userId: session.userId, id: orderId },
      {
        getRelations: true,
        selectAttributes: {
          id: true,
          createdAt: true,
          updatedAt: true,
          status: true,
          totalAmount: true,
          deliveryAddress: true,
          shippingCost: true,
        },
      }
    );

    if (!order) {
      throw new BadRequest(Errors.ORDER_NOT_FOUND);
    }

    return order;
  }

  public async getOrderByIdWithoutValidateUserId(
    session: Session,
    orderId: string
  ): Promise<Partial<TOrderModel>> {
    if (!orderId) throw new BadRequest(Errors.INVALID_PARAMS);

    const order = await this.orderRepository.selectOne({ id: orderId }, { getRelations: true });

    if (!order) {
      throw new BadRequest(Errors.ORDER_NOT_FOUND);
    }

    return order;
  }

  public async getOrdersByUserId(session: Session): Promise<Partial<TOrderModel[]>> {
    if (!session.userId) throw new BadRequest(Errors.INVALID_PARAMS);

    const orders = await this.orderRepository.selectManyWithProductData({ userId: session.userId });

    return orders;
  }

  public async getOrders(session: Session): Promise<Partial<TOrderModel[]>> {
    const orders = await this.orderRepository.selectMany(
      {},
      {
        selectAttributes: {
          id: true,
          createdAt: true,
          updatedAt: true,
          status: true,
          totalAmount: true,
          deliveryAddress: true,
          shippingCost: true,
        },
        getRelations: true,
      }
    );

    return orders;
  }

  public async updateOrder(
    session: Session,
    orderId: string,
    orderData: TOrderUpdateInput
  ): Promise<void> {
    if (!orderData?.status) throw new BadRequest(Errors.INVALID_PARAMS);

    await this.orderRepository.update(orderId, {
      status: orderData.status,
    });
  }

  public async getOrdersFromActualMonth(session: Session): Promise<Partial<TOrderModel>[]> {
    const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

    return await this.orderRepository.selectManyWithProducts({
      createdAt: DatabaseUtilsHelper.moreThanData(firstDayOfMonth),
    });
  }

  private validateOrderData(
    orderData: TOrderCreateInput,
    options: { needAllFields: boolean }
  ): void {
    const { needAllFields } = options;

    let hasInvalidParams: boolean = false;
    let hasRequiredFieldMissing: boolean = false;

    const withoutFieldToUpdate = Object.keys(orderData).length === 0;

    if (needAllFields) {
      const requiredFields = Object.keys(newOrderSchema);
      hasRequiredFieldMissing = !requiredFields.every(
        (field) => orderData[field as keyof TOrderCreateInput]
      );
    }

    hasInvalidParams = withoutFieldToUpdate || hasRequiredFieldMissing;

    if (hasInvalidParams) throw new BadRequest(Errors.INVALID_PARAMS);
  }

  private async adjustStock(
    session: Session,
    productsDataInCart: { productId: string; amount: number }[],
    productsData: Partial<TProductModel>[]
  ): Promise<void> {
    const newProductsData = productsDataInCart.map((productDataInCart) => {
      const product = productsData.find(
        (productData) => productData.id === productDataInCart.productId
      );

      return {
        productId: productDataInCart.productId,
        quantity: product.quantity - productDataInCart.amount,
      };
    });

    await Promise.all(
      newProductsData.map(async (product) => {
        await this.productService.updateProduct(session, product.productId, {
          quantity: product.quantity,
        });
      })
    );
  }
}
