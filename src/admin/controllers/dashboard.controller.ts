import { IDashboardService } from '@src/shared/services/interface';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { auth } from '@src/shared/utils/middlewares';
import { Request } from 'express';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpGet,
  interfaces,
  request,
} from 'inversify-express-utils';

@controller('/dashboard', auth)
export class DashboardController extends BaseHttpController implements interfaces.Controller {
  constructor(
    @inject(TYPES.services.DASHBOARD_SERVICE) private readonly dashboardService: IDashboardService
  ) {
    super();
  }

  @httpGet('/')
  private async getDashboardData(@request() { session }: Request): Promise<any> {
    return this.dashboardService.getDashboardData(session);
  }
}
