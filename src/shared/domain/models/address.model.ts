import { TBaseModel } from './base.modal';
import { TUserModel } from './';

export type TAddressModel = TBaseModel & {
  userId: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  city: string;
  state: string;
  zipCode: string;
  user?: TUserModel;
};

export type TAddressCreateInput = Required<
  Pick<
    TAddressModel,
    'userId' | 'street' | 'number' | 'neighborhood' | 'complement' | 'city' | 'state' | 'zipCode'
  >
>;

export const newAddressSchema: TAddressCreateInput = {
  userId: '',
  street: '',
  number: '',
  neighborhood: '',
  complement: '',
  city: '',
  state: '',
  zipCode: '',
};

export type TAddressUpdateInput = Partial<
  Pick<
    TAddressModel,
    | 'userId'
    | 'street'
    | 'number'
    | 'neighborhood'
    | 'complement'
    | 'city'
    | 'state'
    | 'zipCode'
    | 'id'
  >
>;

export type SelectAddressAttributes = Partial<Record<keyof TAddressModel, boolean>>;
