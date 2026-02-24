import { IOrderService } from '@src/shared/services/interface';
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
import { auth, validateUserStatus } from '@src/shared/utils/middlewares';
import { TOrderModel } from '@src/shared/domain/models/order.model';

@controller('/order', auth, validateUserStatus)
export class OrderController extends BaseHttpController implements interfaces.Controller {
  constructor(@inject(TYPES.services.ORDER_SERVICE) private readonly orderService: IOrderService) {
    super();
  }

  @httpGet('/')
  private async getByUser(@request() { session }: Request): Promise<Partial<TOrderModel>[]> {
    return this.orderService.getOrdersByUserId(session);
  }

  @httpGet('/:id')
  private async getOrderDetails(
    @request() { session }: Request,
    @requestParam('id') orderId: string
  ): Promise<Partial<TOrderModel>> {
    return this.orderService.getOrderById(session, orderId);
  }
}
