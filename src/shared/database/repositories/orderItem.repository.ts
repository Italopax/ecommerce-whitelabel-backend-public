import { SelectOrderItemAttributes, TOrderItemModel } from '@src/shared/domain/models';
import { IOrderItemRepository } from './interfaces';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { OrderItemEntity } from '../entities';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';

@injectable()
export class OrderItemRepository implements IOrderItemRepository {
  private readonly repository: Repository<OrderItemEntity>;

  constructor(@inject(TYPES.DATABASE_SOURCE) private readonly databaseSource: DataSource) {
    this.repository = this.databaseSource.getRepository(OrderItemEntity);
  }

  public async selectOne(
    where: FindOptionsWhere<OrderItemEntity>,
    options: RepositoryFunctionsOptions<SelectOrderItemAttributes> = {}
  ): Promise<TOrderItemModel> {
    const { getRelations = false, selectAttributes } = options;

    return this.repository.findOne({
      where,
      ...(getRelations && {
        relations: {
          order: true,
        },
      }),
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectOneOrFail(
    where: FindOptionsWhere<OrderItemEntity>,
    options: RepositoryFunctionsOptions<SelectOrderItemAttributes> = {}
  ): Promise<TOrderItemModel> {
    const { selectAttributes } = options;

    return this.repository.findOneOrFail({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectMany(
    where: FindOptionsWhere<OrderItemEntity>,
    options: RepositoryFunctionsOptions<SelectOrderItemAttributes> = {}
  ): Promise<TOrderItemModel[]> {
    const { selectAttributes } = options;

    return this.repository.find({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async create(
    order: Partial<TOrderItemModel>,
    options: RepositoryFunctionsOptions<SelectOrderItemAttributes> = {}
  ): Promise<TOrderItemModel> {
    const { selectAttributes, selectData } = options;

    const orderObject = this.repository.create(order);
    const { id } = await this.repository.save(orderObject);

    if (selectData) {
      return this.selectOne({ id }, { selectAttributes });
    }
  }

  public async createBulk(orders: Partial<TOrderItemModel>[]): Promise<void> {
    await this.repository.save(orders);
  }

  public async update(
    orderId: string,
    updateData: Partial<TOrderItemModel>,
    options: RepositoryFunctionsOptions<SelectOrderItemAttributes> = {}
  ): Promise<TOrderItemModel> {
    const { selectAttributes, selectData } = options;

    await this.repository.update(orderId, updateData);

    if (selectData) {
      return this.selectOne({ id: orderId }, { selectAttributes });
    }
  }

  public async softDelete(orderId: string): Promise<void> {
    await this.repository.softDelete({ id: orderId });
  }

  public async checkOrderItemByWhere(order: Partial<TOrderItemModel>): Promise<boolean> {
    return this.repository.exists({ where: order });
  }
}
