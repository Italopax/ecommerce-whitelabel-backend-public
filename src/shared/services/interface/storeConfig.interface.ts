import { BucketData, Session } from '@src/shared/domain/interfaces';
import { TStoreConfigModel, TStoreConfigUpdateInput } from '@src/shared/domain/models';

export interface IStoreConfigService {
  getStoreConfig(session: Session): Promise<Partial<TStoreConfigModel>>;
  updateStoreConfig(session: Session, storeConfigData: TStoreConfigUpdateInput): Promise<void>;
  getSignedUploadSettingsImageUrl(session: Session): Promise<BucketData>;
}
