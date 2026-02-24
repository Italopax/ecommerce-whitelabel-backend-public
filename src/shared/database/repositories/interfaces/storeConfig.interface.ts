import { StoreConfigEntity } from '@src/shared/database/entities';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';
import { SelectStoreConfigAttributes, TStoreConfigModel } from '@src/shared/domain/models';
import { FindOptionsWhere } from 'typeorm';

export interface IStoreConfigRepository {
  selectOne(
    where: FindOptionsWhere<StoreConfigEntity>,
    options?: RepositoryFunctionsOptions<SelectStoreConfigAttributes>
  ): Promise<TStoreConfigModel>;
  update(
    storeConfigId: string,
    updateData: Partial<TStoreConfigModel>,
    options?: RepositoryFunctionsOptions<SelectStoreConfigAttributes>
  ): Promise<TStoreConfigModel>;
}
