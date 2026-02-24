import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { IAdminRepository, IUserRepository } from '@src/shared/database/repositories/interfaces';
import { BadRequest, Errors, Unauthorized } from '@src/shared/utils/errors';
import { EncryptionAdapter, JwtAdapter } from '@src/shared/adapters';
import {
  LoginCredentials,
  LoginOutput,
  RefreshTokenOutput,
  TokensDTO,
} from '@src/shared/domain/interfaces';
import { IAuthService } from './interface';
import { getEnv } from '@src/shared/utils/constants';
import { TAdminModel, TUserModel } from '../domain/models';

@injectable()
export class AuthService implements IAuthService {
  constructor(
    @inject(TYPES.repositories.USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @inject(TYPES.repositories.ADMIN_REPOSITORY) private readonly adminRepository: IAdminRepository,
    @inject(TYPES.adapters.ENCRYPTION_ADAPTER)
    private readonly encryptionAdapter: EncryptionAdapter,
    @inject(TYPES.adapters.JWT_ADAPTER) private readonly jwtAdapter: JwtAdapter
  ) {}

  public async userLogin(authInfos: LoginCredentials): Promise<LoginOutput> {
    if (!authInfos.email || !authInfos.password) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const user = await this.userRepository.selectOne(
      { email: authInfos.email },
      { id: true, password: true }
    );

    this.validateEntityCredentials(user, authInfos.password);

    const { accessToken, refreshToken } = this.generateTokens({
      data: { userId: user.id },
      getRefreshToken: true,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  public userRefreshAccessToken = async (refreshToken: string): Promise<RefreshTokenOutput> => {
    if (!refreshToken) throw new BadRequest(Errors.INVALID_PARAMS);

    const tokenPayload = this.jwtAdapter.decodeToken(refreshToken);
    const user = await this.userRepository.selectOne(
      { id: tokenPayload.userId },
      { id: true, password: true }
    );

    this.validateEntityCredentials(user);

    const { accessToken } = this.generateTokens({
      data: { userId: user.id },
      getRefreshToken: false,
    });

    return {
      accessToken,
    };
  };

  public async adminLogin(authInfos: LoginCredentials): Promise<LoginOutput> {
    if (!authInfos.email || !authInfos.password) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const admin = await this.adminRepository.selectOne(
      { email: authInfos.email },
      { id: true, password: true }
    );

    this.validateEntityCredentials(admin, authInfos.password);

    const { accessToken, refreshToken } = this.generateTokens({
      data: { adminId: admin.id },
      getRefreshToken: true,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  public adminRefreshAccessToken = async (refreshToken: string): Promise<RefreshTokenOutput> => {
    if (!refreshToken) throw new BadRequest(Errors.INVALID_PARAMS);

    const tokenPayload = this.jwtAdapter.decodeToken(refreshToken);
    const admin = await this.adminRepository.selectOne(
      { id: tokenPayload.userId },
      { id: true, password: true }
    );

    this.validateEntityCredentials(admin);

    const { accessToken } = this.generateTokens({
      data: { adminId: admin.id },
      getRefreshToken: false,
    });

    return {
      accessToken,
    };
  };

  private validateEntityCredentials(
    entity: TUserModel | TAdminModel,
    passwordToValidate?: string
  ): void {
    if (!entity) throw new Unauthorized(Errors.USER_OR_PASSWORD_INVALID);

    if (passwordToValidate) {
      const passwordIsCorrect =
        entity.password === this.encryptionAdapter.generateHash(passwordToValidate);

      if (!passwordIsCorrect) throw new Unauthorized(Errors.USER_OR_PASSWORD_INVALID);
    }
  }

  private generateTokens(params: {
    data: Record<string, string>;
    getRefreshToken: boolean;
  }): TokensDTO {
    const { data, getRefreshToken } = params;

    const tokens: TokensDTO = {
      accessToken: this.jwtAdapter.generateToken(data, getEnv().jwt.accessTokenExpiration),
      ...(getRefreshToken && {
        refreshToken: this.jwtAdapter.generateToken(data, getEnv().jwt.refreshTokenExpiration),
      }),
    };

    return tokens;
  }
}
