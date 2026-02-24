import { SelectCartItemAttributes, TCartItemModel } from '@src/shared/domain/models';
import { ICartItemRepository } from './interfaces';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { CartItemEntity } from '../entities';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';

@injectable()
export class CartItemRepository implements ICartItemRepository {
  private readonly repository: Repository<CartItemEntity>;

  constructor(@inject(TYPES.DATABASE_SOURCE) private readonly databaseSource: DataSource) {
    this.repository = this.databaseSource.getRepository(CartItemEntity);
  }

  public async selectOne(
    where: FindOptionsWhere<CartItemEntity>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel> {
    return this.repository.findOne({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectOneOrFail(
    where: FindOptionsWhere<CartItemEntity>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel> {
    return this.repository.findOneOrFail({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectMany(
    where: FindOptionsWhere<CartItemEntity>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel[]> {
    return this.repository.find({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async create(
    cartItem: Partial<TCartItemModel>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel> {
    const cartItemObject = this.repository.create(cartItem);
    const { id } = await this.repository.save(cartItemObject);
    return this.selectOne({ id }, selectAttributes);
  }

  public async update(
    cartItemId: string,
    updateData: Partial<TCartItemModel>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel> {
    await this.repository.update(cartItemId, updateData);
    return this.selectOne({ id: cartItemId }, selectAttributes);
  }

  public async softDelete(where: Partial<TCartItemModel>): Promise<void> {
    await this.repository.softDelete(where);
  }

  public async softDeleteById(cartItemId: string): Promise<void> {
    await this.repository.softDelete({ id: cartItemId });
  }

  public async checkCartItemByWhere(cartItem: Partial<TCartItemModel>): Promise<boolean> {
    return this.repository.exists({ where: cartItem });
  }
}
