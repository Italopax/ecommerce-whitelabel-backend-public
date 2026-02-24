import { TOrderModel, TOrderUpdateInput } from '@src/shared/domain/models';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { Request } from 'express';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpGet,
  httpPut,
  interfaces,
  request,
  requestBody,
  requestParam,
} from 'inversify-express-utils';
import httpStatus from 'http-status';
import { StatusCodeResult } from 'inversify-express-utils/lib/cjs/results';
import { auth } from '@src/shared/utils/middlewares';
import { IOrderService } from '@src/shared/services/interface';

@controller('/order')
export class OrderController extends BaseHttpController implements interfaces.Controller {
  constructor(@inject(TYPES.services.ORDER_SERVICE) private readonly orderService: IOrderService) {
    super();
  }

  @httpGet('/details/:id', auth)
  private async getOrder(
    @request() { session }: Request,
    @requestParam('id') id: string
  ): Promise<Partial<TOrderModel>> {
    return this.orderService.getOrderByIdWithoutValidateUserId(session, id);
  }

  @httpGet('/list', auth)
  private async getOrders(@request() { session }: Request): Promise<Partial<TOrderModel>[]> {
    return this.orderService.getOrders(session);
  }

  @httpPut('/:id', auth)
  private async update(
    @request() { session }: Request,
    @requestParam('id') id: string,
    @requestBody() orderData: TOrderUpdateInput
  ): Promise<StatusCodeResult> {
    const bodyInfos: TOrderUpdateInput = {
      status: orderData.status,
    };

    await this.orderService.updateOrder(session, id, bodyInfos);
    return this.statusCode(httpStatus.NO_CONTENT);
  }
}
