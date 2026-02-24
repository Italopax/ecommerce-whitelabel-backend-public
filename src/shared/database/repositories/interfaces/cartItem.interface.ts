import { CartItemEntity } from '@src/shared/database/entities';
import { SelectCartItemAttributes, TCartItemModel } from '@src/shared/domain/models';
import { FindOptionsWhere } from 'typeorm';

export interface ICartItemRepository {
  selectOne(
    where: FindOptionsWhere<CartItemEntity>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel>;
  selectOneOrFail(
    where: FindOptionsWhere<CartItemEntity>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel>;
  selectMany(
    where: FindOptionsWhere<CartItemEntity>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel[]>;
  create(
    cartItem: Partial<TCartItemModel>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel>;
  update(
    cartItemId: string,
    updateData: Partial<TCartItemModel>,
    selectAttributes?: SelectCartItemAttributes
  ): Promise<TCartItemModel>;
  softDeleteById(cartItemId: string): Promise<void>;
  softDelete(where: Partial<TCartItemModel>): Promise<void>;
  checkCartItemByWhere(cartItem: Partial<TCartItemModel>): Promise<boolean>;
}
