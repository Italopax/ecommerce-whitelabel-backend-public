import { TBaseModel } from './base.modal';

export type TStoreConfigModel = TBaseModel & {
  storeName: string;
  description: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  contactPhone: string;
  contactEmail: string;
  shippingFee: string;
};

export type TStoreConfigUpdateInput = Partial<
  Pick<
    TStoreConfigModel,
    | 'storeName'
    | 'description'
    | 'logoUrl'
    | 'primaryColor'
    | 'secondaryColor'
    | 'contactPhone'
    | 'contactEmail'
    | 'shippingFee'
  >
>;

export type SelectStoreConfigAttributes = Partial<Record<keyof TStoreConfigModel, boolean>>;
