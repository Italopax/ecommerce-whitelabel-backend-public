import { OrderEntity } from '@src/shared/database/entities';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';
import { SelectOrderAttributes, TOrderModel } from '@src/shared/domain/models';
import { FindOptionsWhere } from 'typeorm';

export interface IOrderRepository {
  selectOne(
    where: FindOptionsWhere<OrderEntity>,
    options?: RepositoryFunctionsOptions<SelectOrderAttributes>
  ): Promise<TOrderModel>;
  selectOneOrFail(
    where: FindOptionsWhere<OrderEntity>,
    options?: RepositoryFunctionsOptions<SelectOrderAttributes>
  ): Promise<TOrderModel>;
  selectMany(
    where: FindOptionsWhere<OrderEntity>,
    options?: RepositoryFunctionsOptions<SelectOrderAttributes>
  ): Promise<TOrderModel[]>;
  create(
    order: Partial<TOrderModel>,
    options?: RepositoryFunctionsOptions<SelectOrderAttributes>
  ): Promise<TOrderModel>;
  update(
    orderId: string,
    updateData: Partial<TOrderModel>,
    options?: RepositoryFunctionsOptions<SelectOrderAttributes>
  ): Promise<TOrderModel>;
  softDelete(orderId: string): Promise<void>;
  checkOrderByWhere(order: Partial<TOrderModel>): Promise<boolean>;
  selectManyWithProducts(where: FindOptionsWhere<OrderEntity>): Promise<TOrderModel[]>;
  selectManyWithProductData(where: FindOptionsWhere<OrderEntity>): Promise<TOrderModel[]>;
}
