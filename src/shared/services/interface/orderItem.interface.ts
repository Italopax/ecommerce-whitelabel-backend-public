import { Session } from '@src/shared/domain/interfaces';
import { TOrderItemCreateInput, TOrderItemModel } from '@src/shared/domain/models';

export interface IOrderItemService {
  getOrderItemsByOrderId(session: Session, orderId: string): Promise<Partial<TOrderItemModel>[]>;
  createOrderItemBulk(session: Session, orderItemDatas: TOrderItemCreateInput[]): Promise<void>;
}
