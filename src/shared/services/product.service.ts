import {
  newProductSchema,
  TProductCreateInput,
  TProductModel,
  TProductUpdateInput,
} from '@src/shared/domain/models';
import { IProductService } from './interface';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { IProductRepository } from '@src/shared/database/repositories/interfaces';
import { BadRequest, Errors } from '@src/shared/utils/errors';
import { BucketData, Session } from '@src/shared/domain/interfaces';
import { IStorage } from '../utils/mechanisms/interface/storage.interface';

@injectable()
export class ProductService implements IProductService {
  private readonly productBucket = 'products';

  constructor(
    @inject(TYPES.repositories.PRODUCT_REPOSITORY)
    private readonly productRepository: IProductRepository,
    @inject(TYPES.mechanisms.STORAGE_MECHANISMS) private readonly storageMechanism: IStorage
  ) {}

  public async createProduct(
    _session: Session,
    productData: TProductCreateInput
  ): Promise<Partial<TProductModel>> {
    const requiredFields = Object.keys(newProductSchema);
    const hasAllRequiredFields = requiredFields.every(
      (field) => productData[field as keyof TProductCreateInput]
    );

    if (!hasAllRequiredFields) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const productAlreadyExist = await this.productRepository.selectOne({ name: productData.name });
    if (productAlreadyExist) {
      throw new BadRequest(Errors.PRODUCT_ALREADY_CREATED);
    }

    const publicImageUrl: string = this.storageMechanism.getFileUrl(
      this.productBucket,
      productData.imageUrl
    );

    productData.imageUrl = publicImageUrl;

    return this.productRepository.create(productData, {
      name: true,
      description: true,
      price: true,
      quantity: true,
      imageUrl: true,
    });
  }

  public async getProduct(_session: Session, productId: string): Promise<Partial<TProductModel>> {
    if (!productId) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const product = await this.productRepository.selectOne(
      { id: productId },
      { name: true, description: true, price: true, imageUrl: true, quantity: true, id: true }
    );

    if (!product) {
      throw new BadRequest(Errors.PRODUCT_NOT_FOUND);
    }

    return product;
  }

  public async getProductsByIds(
    _session: Session,
    productIds: string[]
  ): Promise<Partial<TProductModel>[]> {
    if (!productIds?.length) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const products = await this.productRepository.selectByIds(productIds, {
      name: true,
      description: true,
      price: true,
      imageUrl: true,
      quantity: true,
      id: true,
    });

    return products;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async listProducts(_session: Session): Promise<Partial<TProductModel>[]> {
    const products = await this.productRepository.selectMany(
      {},
      { name: true, description: true, price: true, imageUrl: true, quantity: true, id: true }
    );

    return products;
  }

  public async updateProduct(
    _session: Session,
    productId: string,
    productData: TProductUpdateInput
  ): Promise<void> {
    const withoutFieldToUpdate = Object.keys(productData).length === 0;
    if (withoutFieldToUpdate) throw new BadRequest(Errors.INVALID_PARAMS);

    const product = await this.productRepository.selectOne(
      { id: productId },
      {
        name: true,
        description: true,
        price: true,
        quantity: true,
        imageUrl: true,
      }
    );

    if (!product) throw new BadRequest(Errors.PRODUCT_NOT_FOUND);

    const isSameProductData = Object.keys(productData).every((key: string): boolean => {
      const keyField = key as unknown as keyof TProductUpdateInput;
      return productData[keyField] === product[keyField];
    });

    if (isSameProductData) throw new BadRequest(Errors.DATA_SENT_IS_SAME_AS_ACTUAL_DATA);

    if (productData.name && productData.name !== product.name) {
      const nameAlreadyUsed = await this.productRepository.selectOne({
        name: productData.name,
      });

      if (nameAlreadyUsed) throw new BadRequest(Errors.ITEM_WITH_THIS_NAME_ALREADY_CREATED);
    }

    if (productData.imageUrl && productData.imageUrl !== product.imageUrl) {
      const publicImageUrl: string = this.storageMechanism.getFileUrl(
        this.productBucket,
        productData.imageUrl
      );

      productData.imageUrl = publicImageUrl;
    }

    await this.productRepository.update(productId, productData);
  }

  public async removeProduct(_session: Session, productId: string): Promise<void> {
    const product = await this.productRepository.checkProductByWhere({ id: productId });

    if (!product) throw new BadRequest(Errors.PRODUCT_NOT_FOUND);

    await this.productRepository.softDelete(productId);
  }

  public async getSignedUploadProductImageUrl(session: Session): Promise<BucketData> {
    const productPath: string = String(new Date().getTime());

    return this.storageMechanism.getSignedUrlFromBucket(this.productBucket, productPath);
  }
}
