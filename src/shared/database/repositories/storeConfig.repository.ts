import { SelectStoreConfigAttributes, TStoreConfigModel } from '@src/shared/domain/models';
import { IStoreConfigRepository } from './interfaces';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { StoreConfigEntity } from '../entities';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';

@injectable()
export class StoreConfigRepository implements IStoreConfigRepository {
  private readonly repository: Repository<StoreConfigEntity>;

  constructor(@inject(TYPES.DATABASE_SOURCE) private readonly databaseSource: DataSource) {
    this.repository = this.databaseSource.getRepository(StoreConfigEntity);
  }

  public async selectOne(
    where: FindOptionsWhere<StoreConfigEntity>,
    options: RepositoryFunctionsOptions<SelectStoreConfigAttributes> = {}
  ): Promise<TStoreConfigModel> {
    const { selectAttributes } = options;

    return this.repository.findOne({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async update(
    orderId: string,
    updateData: Partial<TStoreConfigModel>,
    options: RepositoryFunctionsOptions<SelectStoreConfigAttributes> = {}
  ): Promise<TStoreConfigModel> {
    const { selectAttributes, selectData } = options;

    await this.repository.update(orderId, updateData);

    if (selectData) {
      return this.selectOne({ id: orderId }, { selectAttributes });
    }
  }
}
