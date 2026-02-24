import { TStoreConfigModel } from '@src/shared/domain/models';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { Request } from 'express';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpGet,
  interfaces,
  request,
} from 'inversify-express-utils';
import { IStoreConfigService } from '@src/shared/services/interface';

@controller('/storeConfig')
export class StoreConfigController extends BaseHttpController implements interfaces.Controller {
  constructor(
    @inject(TYPES.services.STORE_CONFIG_SERVICE)
    private readonly storeConfigService: IStoreConfigService
  ) {
    super();
  }

  @httpGet('/')
  private async getStoreConfig(
    @request() { session }: Request
  ): Promise<Partial<TStoreConfigModel>> {
    return this.storeConfigService.getStoreConfig(session);
  }
}
