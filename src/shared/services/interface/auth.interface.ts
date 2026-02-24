import { LoginCredentials, LoginOutput, RefreshTokenOutput } from '@src/shared/domain/interfaces';

export interface IAuthService {
  userLogin(authInfos: LoginCredentials): Promise<LoginOutput>;
  userRefreshAccessToken(refreshToken: string): Promise<RefreshTokenOutput>;
  adminLogin(authInfos: LoginCredentials): Promise<LoginOutput>;
  adminRefreshAccessToken(refreshToken: string): Promise<RefreshTokenOutput>;
}
