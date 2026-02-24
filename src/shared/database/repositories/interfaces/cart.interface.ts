import { CartEntity } from '@src/shared/database/entities';
import { RepositoryFunctionsOptions } from '@src/shared/domain/interfaces';
import { SelectCartAttributes, TCartModel } from '@src/shared/domain/models';
import { FindOptionsWhere } from 'typeorm';

export interface ICartRepository {
  selectOne(
    where: FindOptionsWhere<CartEntity>,
    options?: RepositoryFunctionsOptions<SelectCartAttributes>
  ): Promise<TCartModel>;
  selectOneOrFail(
    where: FindOptionsWhere<CartEntity>,
    selectAttributes?: SelectCartAttributes
  ): Promise<TCartModel>;
  selectMany(
    where: FindOptionsWhere<CartEntity>,
    selectAttributes?: SelectCartAttributes
  ): Promise<TCartModel[]>;
  create(cart: Partial<TCartModel>, selectAttributes?: SelectCartAttributes): Promise<TCartModel>;
  update(
    cartId: string,
    updateData: Partial<TCartModel>,
    selectAttributes?: SelectCartAttributes
  ): Promise<TCartModel>;
  softDelete(where: Partial<TCartModel>): Promise<void>;
  checkCartByWhere(cart: Partial<TCartModel>): Promise<boolean>;
}
