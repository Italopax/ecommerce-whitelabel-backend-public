import { OrderItemEntity } from '@src/shared/database/entities';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';
import { SelectOrderItemAttributes, TOrderItemModel } from '@src/shared/domain/models';
import { FindOptionsWhere } from 'typeorm';

export interface IOrderItemRepository {
  selectOne(
    where: FindOptionsWhere<OrderItemEntity>,
    options?: RepositoryFunctionsOptions<SelectOrderItemAttributes>
  ): Promise<TOrderItemModel>;
  createBulk(orders: Partial<TOrderItemModel>[]): Promise<void>;
  selectOneOrFail(
    where: FindOptionsWhere<OrderItemEntity>,
    options?: RepositoryFunctionsOptions<SelectOrderItemAttributes>
  ): Promise<TOrderItemModel>;
  selectMany(
    where: FindOptionsWhere<OrderItemEntity>,
    options?: RepositoryFunctionsOptions<SelectOrderItemAttributes>
  ): Promise<TOrderItemModel[]>;
  create(
    orderItem: Partial<TOrderItemModel>,
    options?: RepositoryFunctionsOptions<SelectOrderItemAttributes>
  ): Promise<TOrderItemModel>;
  update(
    orderItemId: string,
    updateData: Partial<TOrderItemModel>,
    options?: RepositoryFunctionsOptions<SelectOrderItemAttributes>
  ): Promise<TOrderItemModel>;
  softDelete(orderItemId: string): Promise<void>;
  checkOrderItemByWhere(orderItem: Partial<TOrderItemModel>): Promise<boolean>;
}
