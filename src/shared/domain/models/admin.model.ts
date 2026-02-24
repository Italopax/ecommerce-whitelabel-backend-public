import { TBaseModel } from './base.modal';

export type TAdminModel = TBaseModel & {
  email: string;
  name: string;
  password: string;
  verificationCode: string;
};

export type TAdminCreateInput = Required<Pick<TAdminModel, 'email' | 'name' | 'password'>>;
export type TAdminUpdateInput = Partial<Pick<TAdminModel, 'email' | 'name' | 'password'>>;

export type SelectAdminAttributes = Partial<Record<keyof TAdminModel, boolean>>;
