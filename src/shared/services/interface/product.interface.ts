import { BucketData, Session } from '@src/shared/domain/interfaces';
import { TProductCreateInput, TProductModel, TProductUpdateInput } from '@src/shared/domain/models';

export interface IProductService {
  createProduct(
    session: Session,
    productData: TProductCreateInput
  ): Promise<Partial<TProductModel>>;
  getProduct(session: Session, productId: string): Promise<Partial<TProductModel>>;
  getProductsByIds(_session: Session, productIds: string[]): Promise<Partial<TProductModel>[]>;
  listProducts(session: Session): Promise<Partial<TProductModel>[]>;
  updateProduct(
    session: Session,
    productId: string,
    productData: TProductUpdateInput
  ): Promise<void>;
  removeProduct(session: Session, productId: string): Promise<void>;
  getSignedUploadProductImageUrl(session: Session): Promise<BucketData>;
}
