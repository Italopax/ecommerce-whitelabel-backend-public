import { Session } from '@src/shared/domain/interfaces';
import { TAddressCreateInput, TAddressModel, TAddressUpdateInput } from '@src/shared/domain/models';

export interface IAddressService {
  createAddress(
    _session: Session,
    addressData: TAddressCreateInput
  ): Promise<Partial<TAddressModel>>;
  getById(session: Session, addressId: string): Promise<Partial<TAddressModel>>;
  updateAddress(session: Session, addressData: TAddressUpdateInput): Promise<void>;
  removeAddress(session: Session, addressId: string): Promise<void>;
  listAll(session: Session): Promise<Partial<TAddressModel>[]>;
}
