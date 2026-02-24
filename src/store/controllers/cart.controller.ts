import { ICartService } from '@src/shared/services/interface';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { Request } from 'express';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpDelete,
  httpGet,
  httpPatch,
  httpPost,
  interfaces,
  request,
  requestBody,
} from 'inversify-express-utils';
import { auth, validateUserStatus } from '@src/shared/utils/middlewares';
import { TCartItemCreateInput, TCartModel } from '@src/shared/domain/models';
import httpStatus from 'http-status';
import { StatusCodeResult } from 'inversify-express-utils/lib/cjs/results';

@controller('/cart', auth, validateUserStatus)
export class CartController extends BaseHttpController implements interfaces.Controller {
  constructor(@inject(TYPES.services.CART_SERVICE) private readonly cartService: ICartService) {
    super();
  }

  @httpGet('/')
  private async getCart(@request() { session }: Request): Promise<Partial<TCartModel>> {
    return this.cartService.getCart(session);
  }

  @httpPost('/add-item')
  private async addItemToCart(
    @request() { session }: Request,
    @requestBody() body: TCartItemCreateInput
  ): Promise<StatusCodeResult> {
    const cartItemData: TCartItemCreateInput = {
      productId: body.productId,
      quantity: body.quantity,
    };

    await this.cartService.addItemToCart(session, cartItemData);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpPatch('/change-quantity')
  private async changeCartItemQuantity(
    @request() { session }: Request,
    @requestBody() { cartItemId, quantity }: { cartItemId: string; quantity: number }
  ): Promise<StatusCodeResult> {
    await this.cartService.changeCartItemQuantity(session, cartItemId, quantity);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpDelete('/remove-item')
  private async removeItemFromCart(
    @request() { session }: Request,
    @requestBody() { cartItemId }: { cartItemId: string }
  ): Promise<StatusCodeResult> {
    await this.cartService.removeItemFromCart(session, cartItemId);
    return this.statusCode(httpStatus.NO_CONTENT);
  }
}
