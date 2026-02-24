import { LoginCredentials, LoginOutput, RefreshTokenOutput } from '@src/shared/domain/interfaces';
import { IAuthService } from '@src/shared/services/interface';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpPost,
  interfaces,
  requestBody,
} from 'inversify-express-utils';

@controller('/auth')
export class AuthController extends BaseHttpController implements interfaces.Controller {
  constructor(@inject(TYPES.services.AUTH_SERVICE) private readonly authService: IAuthService) {
    super();
  }

  @httpPost('/login')
  private async login(@requestBody() loginInfos: LoginCredentials): Promise<LoginOutput> {
    const authInfos: LoginCredentials = {
      email: loginInfos.email,
      password: loginInfos.password,
    };

    return this.authService.adminLogin(authInfos);
  }

  @httpPost('/refresh-token')
  private async refreshToken(
    @requestBody() { refreshToken }: { refreshToken: string }
  ): Promise<RefreshTokenOutput> {
    return this.authService.adminRefreshAccessToken(refreshToken);
  }
}
