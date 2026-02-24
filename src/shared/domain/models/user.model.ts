import { UserStatus } from '../enums';
import { TBaseModel } from './base.modal';

export type TUserModel = TBaseModel & {
  email: string;
  document: string;
  phone: string;
  name: string;
  password: string;
  status: UserStatus;
  verificationCode: string;
};

export type TUserCreateInput = Required<
  Pick<TUserModel, 'email' | 'name' | 'password' | 'document' | 'phone'>
>;

export const newUserSchema: TUserCreateInput = {
  email: '',
  name: '',
  password: '',
  document: '',
  phone: '',
};

export type TUserUpdateInput = Partial<
  Pick<
    TUserModel,
    'email' | 'name' | 'password' | 'verificationCode' | 'status' | 'document' | 'phone'
  >
>;

export type SelectUserAttributes = Partial<Record<keyof TUserModel, boolean>>;
