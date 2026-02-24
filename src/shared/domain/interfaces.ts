export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginOutput {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenOutput {
  accessToken: string;
}

export type TokensDTO = Partial<LoginOutput>;

export interface Session {
  userId?: string;
  adminId?: string;
}

export interface EmailData {
  destinyEmail: string;
  title: string;
  text: string;
}

export interface RepositoryFunctionsOptions<T> {
  getRelations?: boolean;
  selectAttributes?: T;
  selectData?: boolean;
}

export interface BucketData {
  signedUrl: string;
  path: string;
}
