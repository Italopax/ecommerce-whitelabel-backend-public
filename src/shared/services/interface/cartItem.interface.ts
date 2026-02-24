import { Session } from '@src/shared/domain/interfaces';
import { TCartItemCreateInput, TCartItemModel } from '@src/shared/domain/models';

export interface ICartItemService {
  createCartItem(
    session: Session,
    cartItemData: TCartItemCreateInput & { cartId: string }
  ): Promise<Partial<TCartItemModel>>;
  getCartItem(session: Session, cartItemId: string): Promise<Partial<TCartItemModel>>;
  alreadyExistCartItem(
    session: Session,
    cartItemData: { cartId: string; productId: string }
  ): Promise<Partial<TCartItemModel>>;
  listCartItems(session: Session, cartId: string): Promise<Partial<TCartItemModel>[]>;
  updateCartItem(
    session: Session,
    cartItemId: string,
    cartItemData: { quantity: number; cartId: string }
  ): Promise<TCartItemModel>;
  removeCartItem(
    session: Session,
    cartItemData: { cartItemId: string; cartId: string }
  ): Promise<void>;
  removeCartItemsByDataCondition(
    _session: Session,
    cartItemData: Partial<TCartItemModel>
  ): Promise<void>;
}
