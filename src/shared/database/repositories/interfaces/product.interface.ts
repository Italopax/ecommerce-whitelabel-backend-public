import { ProductEntity } from '@src/shared/database/entities';
import { SelectProductAttributes, TProductModel } from '@src/shared/domain/models';
import { FindOptionsWhere } from 'typeorm';

export interface IProductRepository {
  selectOne(
    where: FindOptionsWhere<ProductEntity>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel>;
  selectOneOrFail(
    where: FindOptionsWhere<ProductEntity>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel>;
  selectMany(
    where: FindOptionsWhere<ProductEntity>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel[]>;
  selectByIds(ids: string[], selectAttributes?: SelectProductAttributes): Promise<TProductModel[]>;
  create(
    product: Partial<TProductModel>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel>;
  update(
    productId: string,
    updateData: Partial<TProductModel>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel>;
  softDelete(productId: string): Promise<void>;
  checkProductByWhere(product: Partial<TProductModel>): Promise<boolean>;
}
