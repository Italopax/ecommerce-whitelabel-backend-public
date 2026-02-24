import { SelectAddressAttributes, TAddressModel } from '@src/shared/domain/models';
import { IAddressRepository } from './interfaces';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { AddressEntity } from '../entities';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';

@injectable()
export class AddressRepository implements IAddressRepository {
  private readonly repository: Repository<AddressEntity>;

  constructor(@inject(TYPES.DATABASE_SOURCE) private readonly databaseSource: DataSource) {
    this.repository = this.databaseSource.getRepository(AddressEntity);
  }

  public async selectOne(
    where: FindOptionsWhere<AddressEntity>,
    options: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel> {
    const { selectAttributes } = options ?? {};

    return this.repository.findOne({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectOneOrFail(
    where: FindOptionsWhere<AddressEntity>,
    options?: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel> {
    const { selectAttributes } = options ?? {};

    return this.repository.findOneOrFail({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectMany(
    where: FindOptionsWhere<AddressEntity>,
    options?: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel[]> {
    const { selectAttributes } = options ?? {};

    return this.repository.find({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async create(
    address: Partial<TAddressModel>,
    options?: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel> {
    const { selectAttributes } = options ?? {};

    const addressObject = this.repository.create(address);
    const { id } = await this.repository.save(addressObject);

    return this.selectOne({ id }, { selectAttributes });
  }

  public async update(
    addressId: string,
    updateData: Partial<TAddressModel>,
    options?: RepositoryFunctionsOptions<SelectAddressAttributes>
  ): Promise<TAddressModel> {
    const { selectAttributes } = options ?? {};

    await this.repository.update(addressId, updateData);
    return this.selectOne({ id: addressId }, { selectAttributes });
  }

  public async softDelete(addressId: string): Promise<void> {
    await this.repository.softDelete({ id: addressId });
  }

  public async checkAdminByWhere(admin: Partial<TAddressModel>): Promise<boolean> {
    return this.repository.exists({ where: admin });
  }
}
