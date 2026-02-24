import {
  newCartItemSchema,
  TCartItemCreateInput,
  TCartItemModel,
  TCartItemUpdateInput,
} from '@src/shared/domain/models';
import { ICartItemService } from './interface';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { ICartItemRepository } from '@src/shared/database/repositories/interfaces';
import { BadRequest, Errors } from '@src/shared/utils/errors';
import { Session } from '@src/shared/domain/interfaces';

@injectable()
export class CartItemService implements ICartItemService {
  constructor(
    @inject(TYPES.repositories.CART_ITEM_REPOSITORY)
    private readonly cartItemRepository: ICartItemRepository
  ) {}

  public async createCartItem(
    _session: Session,
    cartItemData: TCartItemCreateInput & { cartId: string }
  ): Promise<Partial<TCartItemModel>> {
    const requiredFields = Object.keys(newCartItemSchema);
    const hasAllRequiredFields = requiredFields.every(
      (field) => cartItemData[field as keyof TCartItemCreateInput]
    );

    if (!hasAllRequiredFields) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const cartItemAlreadyExist = await this.alreadyExistCartItem(_session, {
      cartId: cartItemData.cartId,
      productId: cartItemData.productId,
    });

    if (cartItemAlreadyExist) {
      const updatedCartItem = await this.updateCartItem(_session, cartItemAlreadyExist.id, {
        quantity: cartItemAlreadyExist.quantity + cartItemData.quantity,
        cartId: cartItemData.cartId,
      });

      return updatedCartItem;
    }

    return this.cartItemRepository.create(cartItemData, {
      quantity: true,
      cartId: true,
      productId: true,
    });
  }

  public async getCartItem(
    _session: Session,
    cartItemId: string
  ): Promise<Partial<TCartItemModel>> {
    if (!cartItemId) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const cartItem = await this.cartItemRepository.selectOne(
      { id: cartItemId },
      { quantity: true, cartId: true, productId: true }
    );

    if (!cartItem) {
      throw new BadRequest(Errors.CART_ITEM_NOT_FOUND);
    }

    return cartItem;
  }

  public async alreadyExistCartItem(
    _session: Session,
    cartItemData: { cartId: string; productId: string }
  ): Promise<Partial<TCartItemModel> | undefined> {
    const cartItem = await this.cartItemRepository.selectOne(
      { productId: cartItemData.productId, cartId: cartItemData.cartId },
      { quantity: true, cartId: true, productId: true, id: true }
    );

    return cartItem;
  }

  // não sei se será necessária
  public async listCartItems(
    _session: Session,
    cartId: string
  ): Promise<Partial<TCartItemModel>[]> {
    if (!cartId) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const cartItems = await this.cartItemRepository.selectMany(
      { cartId },
      { quantity: true, cartId: true, productId: true }
    );

    return cartItems;
  }

  public async updateCartItem(
    _session: Session,
    cartItemId: string,
    cartItemData: { quantity: number; cartId: string }
  ): Promise<TCartItemModel> {
    const withoutFieldToUpdate = Object.keys(cartItemData).length === 0;
    if (withoutFieldToUpdate) throw new BadRequest(Errors.INVALID_PARAMS);

    const cartItem = await this.cartItemRepository.selectOne(
      { id: cartItemId, cartId: cartItemData.cartId },
      { quantity: true }
    );

    if (!cartItem) throw new BadRequest(Errors.CART_ITEM_NOT_FOUND);

    const isSameCartItemData = Object.keys(cartItem).every((key: string): boolean => {
      const keyField = key as unknown as keyof TCartItemUpdateInput;
      return cartItem[keyField] === cartItemData[keyField];
    });

    if (isSameCartItemData) throw new BadRequest(Errors.DATA_SENT_IS_SAME_AS_ACTUAL_DATA);

    const updatedCartItem = await this.cartItemRepository.update(
      cartItemId,
      { quantity: cartItemData.quantity },
      { quantity: true, cartId: true, productId: true }
    );

    return updatedCartItem;
  }

  public async removeCartItem(
    _session: Session,
    cartItemData: { cartItemId: string; cartId: string }
  ): Promise<void> {
    const { cartItemId, cartId } = cartItemData;

    const cartItem = await this.cartItemRepository.checkCartItemByWhere({ id: cartItemId, cartId });

    if (!cartItem) throw new BadRequest(Errors.CART_ITEM_NOT_FOUND);

    await this.cartItemRepository.softDeleteById(cartItemId);
  }

  public async removeCartItemsByDataCondition(
    _session: Session,
    cartItemData: Partial<TCartItemModel>
  ): Promise<void> {
    await this.cartItemRepository.softDelete(cartItemData);
  }
}
