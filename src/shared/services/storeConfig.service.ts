import { IStoreConfigService } from './interface';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { IStoreConfigRepository } from '@src/shared/database/repositories/interfaces';
import { BucketData, Session } from '@src/shared/domain/interfaces';
import { BadRequest, Errors } from '../utils/errors';
import { TStoreConfigModel, TStoreConfigUpdateInput } from '../domain/models';
import { IStorage } from '../utils/mechanisms/interface/storage.interface';

@injectable()
export class StoreConfigService implements IStoreConfigService {
  private readonly storeSettingsBucket: string = 'storeSettings';

  constructor(
    @inject(TYPES.repositories.STORE_CONFIG_REPOSITORY)
    private readonly storeConfigRepository: IStoreConfigRepository,
    @inject(TYPES.mechanisms.STORAGE_MECHANISMS) private readonly storageMechanism: IStorage
  ) {}

  public async getStoreConfig(session: Session): Promise<Partial<TStoreConfigModel>> {
    const storeConfig = await this.storeConfigRepository.selectOne({});

    if (!storeConfig) throw new BadRequest(Errors.STORE_CONFIG_NOT_FOUND);

    return storeConfig;
  }

  public async updateStoreConfig(
    session: Session,
    storeConfigData: TStoreConfigUpdateInput
  ): Promise<void> {
    const withoutFieldToUpdate = Object.keys(storeConfigData).length === 0;
    if (withoutFieldToUpdate) throw new BadRequest(Errors.INVALID_PARAMS);

    const storeConfig = await this.storeConfigRepository.selectOne({});

    if (!storeConfig) throw new BadRequest(Errors.STORE_CONFIG_NOT_FOUND);

    const isSameProductData = Object.keys(storeConfigData).every((key: string): boolean => {
      const keyField = key as unknown as keyof TStoreConfigUpdateInput;
      return storeConfigData[keyField] === storeConfig[keyField];
    });

    if (isSameProductData) throw new BadRequest(Errors.DATA_SENT_IS_SAME_AS_ACTUAL_DATA);

    if (storeConfigData.logoUrl) {
      const publicImageUrl: string = this.storageMechanism.getFileUrl(
        this.storeSettingsBucket,
        storeConfigData.logoUrl
      );

      storeConfigData.logoUrl = publicImageUrl;
    }

    await this.storeConfigRepository.update(storeConfig.id, storeConfigData);
  }

  public async getSignedUploadSettingsImageUrl(session: Session): Promise<BucketData> {
    const bucketName: string = String(new Date().getTime());

    return this.storageMechanism.getSignedUrlFromBucket(this.storeSettingsBucket, bucketName);
  }
}
