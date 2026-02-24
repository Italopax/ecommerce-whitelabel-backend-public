import { TBaseModel } from './base.modal';

export type TProductModel = TBaseModel & {
  name: string;
  description: string;
  price: string;
  quantity: number;
  imageUrl: string;
};

export type TProductCreateInput = Required<
  Pick<TProductModel, 'name' | 'description' | 'price' | 'quantity' | 'imageUrl'>
>;

export const newProductSchema: TProductCreateInput = {
  name: '',
  description: '',
  price: '',
  quantity: 0,
  imageUrl: '',
};

export type TProductUpdateInput = Partial<
  Pick<TProductModel, 'name' | 'description' | 'price' | 'quantity' | 'imageUrl'>
>;

export type SelectProductAttributes = Partial<Record<keyof TProductModel, boolean>>;
