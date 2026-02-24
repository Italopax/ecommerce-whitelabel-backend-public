import { SelectOrderAttributes, TOrderModel } from '@src/shared/domain/models';
import { IOrderRepository } from './interfaces';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { OrderEntity } from '../entities';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';

@injectable()
export class OrderRepository implements IOrderRepository {
  private readonly repository: Repository<OrderEntity>;

  constructor(@inject(TYPES.DATABASE_SOURCE) private readonly databaseSource: DataSource) {
    this.repository = this.databaseSource.getRepository(OrderEntity);
  }

  public async selectOne(
    where: FindOptionsWhere<OrderEntity>,
    options: RepositoryFunctionsOptions<SelectOrderAttributes> = {}
  ): Promise<TOrderModel> {
    const { selectAttributes, getRelations = false } = options;

    return this.repository.findOne({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
      ...(getRelations && {
        relations: ['user', 'orderItems', 'orderItems.product'],
      }),
    });
  }

  public async selectOneOrFail(
    where: FindOptionsWhere<OrderEntity>,
    options: RepositoryFunctionsOptions<SelectOrderAttributes> = {}
  ): Promise<TOrderModel> {
    const { selectAttributes } = options;

    return this.repository.findOneOrFail({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectMany(
    where: FindOptionsWhere<OrderEntity>,
    options: RepositoryFunctionsOptions<SelectOrderAttributes> = {}
  ): Promise<TOrderModel[]> {
    const { selectAttributes, getRelations } = options;

    return this.repository.find({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
      ...(getRelations && {
        relations: ['user', 'orderItems'],
      }),
    });
  }

  public async selectManyWithProductData(
    where: FindOptionsWhere<OrderEntity>
  ): Promise<TOrderModel[]> {
    return this.repository.find({
      where,
      relations: {
        user: true,
        orderItems: {
          product: true,
        },
      },
    });
  }

  public async selectManyWithProducts(
    where: FindOptionsWhere<OrderEntity>
  ): Promise<TOrderModel[]> {
    return this.repository.find({
      where,
      relations: ['orderItems'],
      withDeleted: true,
    });
  }

  public async create(
    user: Partial<TOrderModel>,
    options: RepositoryFunctionsOptions<SelectOrderAttributes> = {}
  ): Promise<TOrderModel> {
    const { selectAttributes, selectData } = options;

    const userObject = this.repository.create(user);
    const { id } = await this.repository.save(userObject);

    if (selectData) {
      return this.selectOne({ id }, { selectAttributes });
    }
  }

  public async update(
    userId: string,
    updateData: Partial<TOrderModel>,
    options: RepositoryFunctionsOptions<SelectOrderAttributes> = {}
  ): Promise<TOrderModel> {
    const { selectAttributes, selectData } = options;

    await this.repository.update(userId, updateData);

    if (selectData) {
      return this.selectOne({ id: userId }, { selectAttributes });
    }
  }

  public async softDelete(userId: string): Promise<void> {
    await this.repository.softDelete({ id: userId });
  }

  public async checkOrderByWhere(user: Partial<TOrderModel>): Promise<boolean> {
    return this.repository.exists({ where: user });
  }
}
