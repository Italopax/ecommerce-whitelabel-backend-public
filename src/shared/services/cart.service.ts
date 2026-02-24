import { TCartItemCreateInput, TCartModel } from '@src/shared/domain/models';
import { ICartItemService, ICartService } from './interface';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { ICartRepository, IProductRepository } from '@src/shared/database/repositories/interfaces';
import { BadRequest, Errors } from '@src/shared/utils/errors';
import { Session } from '@src/shared/domain/interfaces';

@injectable()
export class CartService implements ICartService {
  constructor(
    @inject(TYPES.repositories.CART_REPOSITORY) private readonly cartRepository: ICartRepository,
    @inject(TYPES.services.CART_ITEM_SERVICE)
    private readonly cartItemService: ICartItemService,
    @inject(TYPES.repositories.PRODUCT_REPOSITORY)
    private readonly productRepository: IProductRepository
  ) {}

  public async createCart(_session: Session): Promise<Partial<TCartModel>> {
    if (!_session.userId) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const cartAlreadyExist = await this.cartRepository.checkCartByWhere({
      userId: _session.userId,
    });

    if (cartAlreadyExist) {
      throw new BadRequest(Errors.CART_ALREADY_CREATED);
    }

    return this.cartRepository.create({ userId: _session.userId }, { userId: true });
  }

  public async getCart(_session: Session): Promise<Partial<TCartModel>> {
    if (!_session.userId) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const cart = await this.cartRepository.selectOne(
      { userId: _session.userId },
      { getRelations: true }
    );

    if (!cart) {
      throw new BadRequest(Errors.CART_NOT_FOUND);
    }

    return cart;
  }

  public async addItemToCart(_session: Session, cartItemData: TCartItemCreateInput): Promise<void> {
    const quantityIsNotValid =
      !Number.isInteger(cartItemData.quantity) || cartItemData.quantity < 1;

    if (!_session.userId || quantityIsNotValid) throw new BadRequest(Errors.INVALID_PARAMS);

    const cart = await this.cartRepository.selectOne(
      { userId: _session.userId },
      {
        selectAttributes: { id: true },
      }
    );

    if (!cart) throw new BadRequest(Errors.CART_NOT_FOUND);

    const cartItem = await this.cartItemService.alreadyExistCartItem(_session, {
      cartId: cart.id,
      productId: cartItemData.productId,
    });

    const quantityToValidate = cartItem
      ? cartItem.quantity + cartItemData.quantity
      : cartItemData.quantity;

    await this.validateProductAmount(cartItemData.productId, quantityToValidate);

    await this.cartItemService.createCartItem(_session, {
      ...cartItemData,
      cartId: cart.id,
    });
  }

  public async changeCartItemQuantity(
    _session: Session,
    cartItemId: string,
    quantity: number
  ): Promise<void> {
    const quantityIsNotValid = !Number.isInteger(quantity) || quantity < 1;

    if (!_session.userId || !cartItemId || quantityIsNotValid)
      throw new BadRequest(Errors.INVALID_PARAMS);

    const cart = await this.cartRepository.selectOne(
      { userId: _session.userId },
      {
        selectAttributes: { id: true },
      }
    );

    if (!cart) throw new BadRequest(Errors.CART_NOT_FOUND);

    const cartItemData = await this.cartItemService.getCartItem(_session, cartItemId);
    await this.validateProductAmount(cartItemData.productId, quantity);

    await this.cartItemService.updateCartItem(_session, cartItemId, { quantity, cartId: cart.id });
  }

  public async removeItemFromCart(_session: Session, cartItemId: string): Promise<void> {
    if (!_session.userId) throw new BadRequest(Errors.INVALID_PARAMS);

    const cart = await this.cartRepository.selectOne(
      { userId: _session.userId },
      {
        selectAttributes: { id: true },
      }
    );

    if (!cart) throw new BadRequest(Errors.CART_NOT_FOUND);

    await this.cartItemService.removeCartItem(_session, {
      cartItemId,
      cartId: cart.id,
    });
  }

  public async cleanCart(session: Session): Promise<void> {
    if (!session.userId) throw new BadRequest(Errors.INVALID_PARAMS);

    const cart = await this.cartRepository.selectOne(
      { userId: session.userId },
      {
        selectAttributes: {
          id: true,
        },
      }
    );

    if (!cart) throw new BadRequest(Errors.CART_NOT_FOUND);

    await this.cartItemService.removeCartItemsByDataCondition(session, { cartId: cart.id });
  }

  private async validateProductAmount(productId: string, quantity: number): Promise<void> {
    const product = await this.productRepository.selectOne({ id: productId });
    if (!product) throw new BadRequest(Errors.PRODUCT_NOT_FOUND);

    if (product.quantity < quantity) throw new BadRequest(Errors.INSUFFICIENT_PRODUCT_QUANTITY);
  }
}
