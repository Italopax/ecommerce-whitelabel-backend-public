import { OrderStatus } from '../enums';
import { TBaseModel } from './base.modal';
import { TOrderItemModel } from './orderItem.model';

export type TOrderModel = TBaseModel & {
  userId: string;
  status: OrderStatus;
  shippingCost: string;
  deliveryAddress: Record<string, any>;
  totalAmount?: string;
  orderItems?: TOrderItemModel[];
};

export type TOrderCreateInput = Required<{ addressId: string }>;

export const newOrderSchema: TOrderCreateInput = {
  addressId: '',
};

export type TOrderUpdateInput = Partial<Pick<TOrderModel, 'status'>>;

export type SelectOrderAttributes = Partial<Record<keyof TOrderModel, boolean>>;
