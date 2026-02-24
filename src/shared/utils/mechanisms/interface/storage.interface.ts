import { BucketData } from '@src/shared/domain/interfaces';

export interface IStorage {
  getSignedUrlFromBucket(bucket: string, path: string): Promise<BucketData>;
  getFileUrl(bucket: string, path: string): string;
}
