import { SelectProductAttributes, TProductModel } from '@src/shared/domain/models';
import { IProductRepository } from './interfaces';
import { DataSource, FindOptionsWhere, In, Repository } from 'typeorm';
import { ProductEntity } from '../entities';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';

@injectable()
export class ProductRepository implements IProductRepository {
  private readonly repository: Repository<ProductEntity>;

  constructor(@inject(TYPES.DATABASE_SOURCE) private readonly databaseSource: DataSource) {
    this.repository = this.databaseSource.getRepository(ProductEntity);
  }

  public async selectOne(
    where: FindOptionsWhere<ProductEntity>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel> {
    return this.repository.findOne({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectOneOrFail(
    where: FindOptionsWhere<ProductEntity>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel> {
    return this.repository.findOneOrFail({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectMany(
    where: FindOptionsWhere<ProductEntity>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel[]> {
    return this.repository.find({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectByIds(
    ids: string[],
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel[]> {
    return this.repository.find({
      where: { id: In(ids) },
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async create(
    product: Partial<TProductModel>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel> {
    const productObject = this.repository.create(product);
    const { id } = await this.repository.save(productObject);

    return this.selectOne({ id }, selectAttributes);
  }

  public async update(
    productId: string,
    updateData: Partial<TProductModel>,
    selectAttributes?: SelectProductAttributes
  ): Promise<TProductModel> {
    await this.repository.update(productId, updateData);
    return this.selectOne({ id: productId }, selectAttributes);
  }

  public async softDelete(productId: string): Promise<void> {
    await this.repository.softDelete({ id: productId });
  }

  public async checkProductByWhere(product: Partial<TProductModel>): Promise<boolean> {
    return this.repository.exists({ where: product });
  }
}
