import { IOrderService } from '@src/shared/services/interface';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { Request } from 'express';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpPost,
  interfaces,
  request,
  requestBody,
} from 'inversify-express-utils';
import { auth, validateUserStatus } from '@src/shared/utils/middlewares';
import { TOrderCreateInput } from '@src/shared/domain/models/order.model';
import httpStatus from 'http-status';
import { StatusCodeResult } from 'inversify-express-utils/lib/cjs/results';

@controller('/payment', auth, validateUserStatus)
export class PaymentController extends BaseHttpController implements interfaces.Controller {
  constructor(@inject(TYPES.services.ORDER_SERVICE) private readonly orderService: IOrderService) {
    super();
  }

  @httpPost('/')
  private async payment(
    @request() { session }: Request,
    @requestBody() body: TOrderCreateInput
  ): Promise<Partial<StatusCodeResult>> {
    await this.orderService.createOrder(session, {
      addressId: body.addressId,
    });

    return this.statusCode(httpStatus.NO_CONTENT);
  }
}
