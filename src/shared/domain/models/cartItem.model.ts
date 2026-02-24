import { TBaseModel } from './base.modal';
import { TCartModel } from './';
import { TProductModel } from './';

export type TCartItemModel = TBaseModel & {
  quantity: number;
  cartId: string;
  productId: string;
  cart?: TCartModel;
  product?: TProductModel;
};

export type TCartItemCreateInput = Required<Pick<TCartItemModel, 'quantity' | 'productId'>>;

export const newCartItemSchema: TCartItemCreateInput = {
  quantity: 0,
  productId: '',
};

export type TCartItemUpdateInput = Partial<Pick<TCartItemModel, 'quantity'>>;

export type SelectCartItemAttributes = Partial<Record<keyof TCartItemModel, boolean>>;
