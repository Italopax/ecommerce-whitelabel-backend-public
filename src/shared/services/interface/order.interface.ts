import { Session } from '@src/shared/domain/interfaces';
import { TOrderCreateInput, TOrderModel, TOrderUpdateInput } from '@src/shared/domain/models';

export interface IOrderService {
  createOrder(session: Session, orderData: TOrderCreateInput): Promise<void>;
  updateOrder(session: Session, orderId: string, orderData: TOrderUpdateInput): Promise<void>;
  getOrderById(session: Session, orderId: string): Promise<Partial<TOrderModel>>;
  getOrdersByUserId(session: Session): Promise<Partial<TOrderModel>[]>;
  getOrders(session: Session): Promise<Partial<TOrderModel>[]>;
  getOrderByIdWithoutValidateUserId(
    session: Session,
    orderId: string
  ): Promise<Partial<TOrderModel>>;
  getOrdersFromActualMonth(session: Session): Promise<Partial<TOrderModel>[]>;
}
