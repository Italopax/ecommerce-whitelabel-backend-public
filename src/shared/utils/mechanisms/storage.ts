import { SupabaseClient } from '@supabase/supabase-js';
import { Supabase } from './supabase';
import { IStorage } from './interface/storage.interface';
import { injectable } from 'inversify';
import { BucketData } from '@src/shared/domain/interfaces';
import { BadRequest } from '../errors';

@injectable()
export class Storage implements IStorage {
  private client: SupabaseClient = Supabase.getClient();

  public async getSignedUrlFromBucket(bucket: string, path: string): Promise<BucketData> {
    const storageReturn = await this.client.storage.from(bucket).createSignedUploadUrl(path, {
      upsert: true,
    });

    if (storageReturn.error) throw new BadRequest(storageReturn.error.message);

    return {
      signedUrl: storageReturn.data.signedUrl,
      path: storageReturn.data.path,
    };
  }

  public getFileUrl(bucket: string, path: string): string {
    const { data } = this.client.storage.from(bucket).getPublicUrl(path);

    return data.publicUrl;
  }
}
