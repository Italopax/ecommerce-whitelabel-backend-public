import { SelectCartAttributes, TCartModel } from '@src/shared/domain/models';
import { ICartRepository } from './interfaces';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { CartEntity } from '../entities';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';

@injectable()
export class CartRepository implements ICartRepository {
  private readonly repository: Repository<CartEntity>;

  constructor(@inject(TYPES.DATABASE_SOURCE) private readonly databaseSource: DataSource) {
    this.repository = this.databaseSource.getRepository(CartEntity);
  }

  public async selectOne(
    where: FindOptionsWhere<CartEntity>,
    options: RepositoryFunctionsOptions<SelectCartAttributes>
  ): Promise<TCartModel> {
    const { getRelations = false, selectAttributes } = options;

    return this.repository.findOne({
      where,
      ...(getRelations && {
        relations: {
          cartItems: {
            product: true,
          },
        },
      }),
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectOneOrFail(
    where: FindOptionsWhere<CartEntity>,
    selectAttributes?: SelectCartAttributes
  ): Promise<TCartModel> {
    return this.repository.findOneOrFail({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectMany(
    where: FindOptionsWhere<CartEntity>,
    selectAttributes?: SelectCartAttributes
  ): Promise<TCartModel[]> {
    return this.repository.find({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async create(
    cart: Partial<TCartModel>,
    selectAttributes?: SelectCartAttributes
  ): Promise<TCartModel> {
    const cartObject = this.repository.create(cart);
    const { id } = await this.repository.save(cartObject);
    return this.selectOne({ id }, { selectAttributes });
  }

  public async update(
    cartId: string,
    updateData: Partial<TCartModel>,
    selectAttributes?: SelectCartAttributes
  ): Promise<TCartModel> {
    await this.repository.update(cartId, updateData);
    return this.selectOne({ id: cartId }, { selectAttributes });
  }

  public async softDelete(where: Partial<TCartModel>): Promise<void> {
    await this.repository.softDelete({ ...where });
  }

  public async checkCartByWhere(cart: Partial<TCartModel>): Promise<boolean> {
    return this.repository.exists({ where: cart });
  }
}
