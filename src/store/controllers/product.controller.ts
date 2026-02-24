import { IProductService } from '@src/shared/services/interface';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { Request } from 'express';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpGet,
  interfaces,
  request,
  requestParam,
} from 'inversify-express-utils';
import { TProductModel } from '@src/shared/domain/models';

@controller('/product')
export class ProductController extends BaseHttpController implements interfaces.Controller {
  constructor(
    @inject(TYPES.services.PRODUCT_SERVICE) private readonly productService: IProductService
  ) {
    super();
  }

  @httpGet('/details/:id')
  private async getProduct(
    @request() { session }: Request,
    @requestParam('id') id: string
  ): Promise<Partial<TProductModel>> {
    return this.productService.getProduct(session, id);
  }

  @httpGet('/list')
  private async getProducts(@request() { session }: Request): Promise<Partial<TProductModel>[]> {
    return this.productService.listProducts(session);
  }
}
