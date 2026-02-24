import { TBaseModel } from './base.modal';
import { TCartItemModel } from './';
import { TUserModel } from './';

export type TCartModel = TBaseModel & {
  userId: string;
  user?: TUserModel;
  cartItems?: TCartItemModel[];
};

export type TCartCreateInput = Required<Pick<TCartModel, 'userId'>>;

export const newCartSchema: TCartCreateInput = {
  userId: '',
};

export type TCartUpdateInput = Partial<Pick<TCartModel, 'userId'>>;

export type SelectCartAttributes = Partial<Record<keyof TCartModel, boolean>>;
