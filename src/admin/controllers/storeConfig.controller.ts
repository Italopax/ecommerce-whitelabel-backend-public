import { TStoreConfigModel, TStoreConfigUpdateInput } from '@src/shared/domain/models';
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
} from 'inversify-express-utils';
import httpStatus from 'http-status';
import { StatusCodeResult } from 'inversify-express-utils/lib/cjs/results';
import { auth } from '@src/shared/utils/middlewares';
import { IStoreConfigService } from '@src/shared/services/interface';
import { BucketData } from '@src/shared/domain/interfaces';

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

  @httpPut('/', auth)
  private async update(
    @request() { session }: Request,
    @requestBody() storeConfigData: TStoreConfigUpdateInput
  ): Promise<StatusCodeResult> {
    const bodyInfos: TStoreConfigUpdateInput = {
      ...(storeConfigData.storeName && { storeName: storeConfigData.storeName }),
      ...(storeConfigData.description && { description: storeConfigData.description }),
      ...(storeConfigData.logoUrl && { logoUrl: storeConfigData.logoUrl }),
      ...(storeConfigData.primaryColor && { primaryColor: storeConfigData.primaryColor }),
      ...(storeConfigData.secondaryColor && { secondaryColor: storeConfigData.secondaryColor }),
      ...(storeConfigData.contactPhone && { contactPhone: storeConfigData.contactPhone }),
      ...(storeConfigData.contactEmail && { contactEmail: storeConfigData.contactEmail }),
      ...(storeConfigData.shippingFee && { shippingFee: storeConfigData.shippingFee }),
    };

    await this.storeConfigService.updateStoreConfig(session, bodyInfos);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpGet('/bucket', auth)
  private async getBucket(@request() { session }: Request): Promise<BucketData> {
    return this.storeConfigService.getSignedUploadSettingsImageUrl(session);
  }
}
