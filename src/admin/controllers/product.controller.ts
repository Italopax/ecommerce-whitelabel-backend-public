import { TProductCreateInput, TProductModel, TProductUpdateInput } from '@src/shared/domain/models';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { Request } from 'express';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpDelete,
  httpGet,
  httpPost,
  httpPut,
  interfaces,
  request,
  requestBody,
  requestParam,
} from 'inversify-express-utils';
import httpStatus from 'http-status';
import { StatusCodeResult } from 'inversify-express-utils/lib/cjs/results';
import { auth } from '@src/shared/utils/middlewares';
import { IProductService } from '@src/shared/services/interface';
import { BucketData } from '@src/shared/domain/interfaces';

@controller('/product')
export class ProductController extends BaseHttpController implements interfaces.Controller {
  constructor(
    @inject(TYPES.services.PRODUCT_SERVICE) private readonly productService: IProductService
  ) {
    super();
  }

  @httpPost('/', auth)
  private async create(
    @request() { session }: Request,
    @requestBody() productData: TProductCreateInput
  ): Promise<Partial<TProductModel>> {
    const bodyInfos: TProductCreateInput = {
      name: productData.name,
      description: productData.description,
      price: productData.price,
      quantity: productData.quantity,
      imageUrl: productData.imageUrl,
    };

    return this.productService.createProduct(session, bodyInfos);
  }

  @httpGet('/details/:id', auth)
  private async getProduct(
    @request() { session }: Request,
    @requestParam('id') id: string
  ): Promise<Partial<TProductModel>> {
    return this.productService.getProduct(session, id);
  }

  @httpGet('/list', auth)
  private async getProducts(@request() { session }: Request): Promise<Partial<TProductModel>[]> {
    return this.productService.listProducts(session);
  }

  @httpPut('/:id', auth)
  private async update(
    @request() { session }: Request,
    @requestParam('id') id: string,
    @requestBody() productData: TProductUpdateInput
  ): Promise<StatusCodeResult> {
    const bodyInfos: TProductUpdateInput = {
      ...(productData.name && { name: productData.name }),
      ...(productData.price && { price: productData.price }),
      ...(productData.quantity && { quantity: productData.quantity }),
      ...(productData.description && { description: productData.description }),
      ...(productData.imageUrl && { imageUrl: productData.imageUrl }),
    };

    await this.productService.updateProduct(session, id, bodyInfos);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpDelete('/:id', auth)
  private async deleteProduct(
    @request() { session }: Request,
    @requestParam('id') id: string
  ): Promise<StatusCodeResult> {
    await this.productService.removeProduct(session, id);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpGet('/bucket', auth)
  private async getBucket(@request() { session }: Request): Promise<BucketData> {
    return this.productService.getSignedUploadProductImageUrl(session);
  }
}
