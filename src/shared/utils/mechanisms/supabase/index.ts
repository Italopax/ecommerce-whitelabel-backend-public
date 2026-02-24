import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { getEnv } from '../../constants';
import { BadRequest, Errors } from '../../errors';

export class Supabase {
  private static client: SupabaseClient;

  public static getClient(): SupabaseClient {
    if (this.client) return this.client;

    const { baseUrl, secretKey } = getEnv().supabase;
    if (!baseUrl || !secretKey) throw new BadRequest(Errors.SUPABASE_INTEGRATION_DATA_MISSING);

    const supabaseClient = createClient(baseUrl, secretKey);
    this.client = supabaseClient;

    return this.client;
  }
}
