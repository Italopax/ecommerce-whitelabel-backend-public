import { Session } from '@src/shared/domain/interfaces';
import { TCartItemCreateInput, TCartModel } from '@src/shared/domain/models';

export interface ICartService {
  createCart(session: Session): Promise<Partial<TCartModel>>;
  getCart(session: Session): Promise<Partial<TCartModel>>;
  addItemToCart(session: Session, cartItemData: TCartItemCreateInput): Promise<void>;
  changeCartItemQuantity(session: Session, cartItemId: string, quantity: number): Promise<void>;
  removeItemFromCart(session: Session, cartItemId: string): Promise<void>;
  cleanCart(session: Session): Promise<void>;
}
