import {
  newAddressSchema,
  TAddressCreateInput,
  TAddressModel,
  TAddressUpdateInput,
} from '@src/shared/domain/models';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { IAddressRepository } from '@src/shared/database/repositories/interfaces';
import { BadRequest, Errors } from '@src/shared/utils/errors';
import { Session } from '@src/shared/domain/interfaces';
import { IAddressService } from './interface';

@injectable()
export class AddressService implements IAddressService {
  constructor(
    @inject(TYPES.repositories.ADDRESS_REPOSITORY)
    private readonly addressRepository: IAddressRepository
  ) {}

  public async createAddress(
    _session: Session,
    addressData: TAddressCreateInput
  ): Promise<Partial<TAddressModel>> {
    this.validateAddressData(addressData, { needAllFields: true });

    const addressAlreadyExist = await this.addressRepository.checkAdminByWhere(addressData);
    if (addressAlreadyExist) {
      throw new BadRequest(Errors.ADDRESS_ALREADY_EXISTS);
    }

    return this.addressRepository.create(addressData);
  }

  public async updateAddress(_session: Session, addressData: TAddressUpdateInput): Promise<void> {
    const { id } = addressData;

    if (!id) throw new BadRequest(Errors.INVALID_PARAMS);

    this.validateAddressData(addressData);

    const addressExist = await this.addressRepository.selectOne({
      id,
      userId: _session.userId,
    });

    if (!addressExist) throw new BadRequest(Errors.ADDRESS_NOT_FOUND);

    const isSameAddressData = Object.keys(addressData).every((key: string): boolean => {
      const keyField = key as unknown as keyof TAddressUpdateInput;
      return addressData[keyField] === addressExist[keyField];
    });

    if (isSameAddressData) throw new BadRequest(Errors.DATA_SENT_IS_SAME_AS_ACTUAL_DATA);

    await this.addressRepository.update(addressExist.id, addressData);
  }

  public async removeAddress(session: Session, addressId: string): Promise<void> {
    if (!addressId) throw new BadRequest(Errors.INVALID_PARAMS);

    const address = await this.addressRepository.checkAdminByWhere({
      id: addressId,
      userId: session.userId,
    });

    if (!address) throw new BadRequest(Errors.ADDRESS_NOT_FOUND);

    await this.addressRepository.softDelete(addressId);
  }

  public async listAll(_session: Session): Promise<Partial<TAddressModel>[]> {
    const addresss = await this.addressRepository.selectMany({ userId: _session.userId });

    return addresss;
  }

  public async getById(_session: Session, addressId: string): Promise<Partial<TAddressModel>> {
    const address = await this.addressRepository.selectOne({ id: addressId });

    if (!address) throw new BadRequest(Errors.ADDRESS_NOT_FOUND);

    return address;
  }

  private validateAddressData(
    addressData: TAddressUpdateInput,
    options?: { needAllFields: boolean }
  ): void {
    let hasInvalidParams: boolean = false;
    let hasRequiredFieldMissing: boolean = false;

    const withoutFieldToUpdate = Object.keys(addressData).length === 0;

    if (options?.needAllFields) {
      const requiredFields = Object.keys(newAddressSchema);
      hasRequiredFieldMissing = !requiredFields.every(
        (field) => addressData[field as keyof TAddressCreateInput]
      );
    }

    hasInvalidParams = withoutFieldToUpdate || hasRequiredFieldMissing;

    if (hasInvalidParams) throw new BadRequest(Errors.INVALID_PARAMS);
  }
}
