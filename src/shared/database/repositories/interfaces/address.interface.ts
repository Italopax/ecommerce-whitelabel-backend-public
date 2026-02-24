import { AddressEntity } from '@src/shared/database/entities';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';
import { SelectAddressAttributes, TAddressModel } from '@src/shared/domain/models';
import { FindOptionsWhere } from 'typeorm';

export interface IAddressRepository {
  selectOne(
    where: FindOptionsWhere<AddressEntity>,
    options?: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel>;
  selectOneOrFail(
    where: FindOptionsWhere<AddressEntity>,
    options?: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel>;
  selectMany(
    where: FindOptionsWhere<AddressEntity>,
    options?: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel[]>;
  create(
    address: Partial<TAddressModel>,
    options?: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel>;
  update(
    addressId: string,
    updateData: Partial<TAddressModel>,
    options?: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel>;
  softDelete(addressId: string): Promise<void>;
  checkAdminByWhere(address: Partial<TAddressModel>): Promise<boolean>;
}
