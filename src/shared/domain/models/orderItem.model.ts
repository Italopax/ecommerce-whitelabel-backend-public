import { TBaseModel } from './base.modal';

export type TOrderItemModel = TBaseModel & {
  orderId: string;
  productId: string;
  unitPrice: string;
  quantity: number;
};

export type TOrderItemCreateInput = Required<
  Pick<TOrderItemModel, 'orderId' | 'productId' | 'unitPrice' | 'quantity'>
>;

export const newOrderItemSchema: TOrderItemCreateInput = {
  orderId: '',
  productId: '',
  unitPrice: '',
  quantity: 0,
};

export type TOrderItemUpdateInput = Partial<
  Pick<TOrderItemModel, 'orderId' | 'productId' | 'unitPrice' | 'quantity'>
>;

export type SelectOrderItemAttributes = Partial<Record<keyof TOrderItemModel, boolean>>;
