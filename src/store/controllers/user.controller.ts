import { TUserCreateInput, TUserModel, TUserUpdateInput } from '@src/shared/domain/models';
import { IUserService } from '@src/shared/services/interface';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { Request } from 'express';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpDelete,
  httpGet,
  httpPatch,
  httpPost,
  httpPut,
  interfaces,
  request,
  requestBody,
} from 'inversify-express-utils';
import httpStatus from 'http-status';
import { StatusCodeResult } from 'inversify-express-utils/lib/cjs/results';
import { ChangePasswordDTO, RecoveryPasswordDTO } from '@src/shared/domain/types';
import { auth, validateUserStatus } from '@src/shared/utils/middlewares';

@controller('/user')
export class UserController extends BaseHttpController implements interfaces.Controller {
  constructor(@inject(TYPES.services.USER_SERVICE) private readonly userService: IUserService) {
    super();
  }

  @httpPost('/')
  private async create(@requestBody() userData: TUserCreateInput): Promise<Partial<TUserModel>> {
    const bodyInfos: TUserCreateInput = {
      email: userData.email,
      name: userData.name,
      password: userData.password,
      document: userData.document,
      phone: userData.phone,
    };

    return this.userService.createUser(bodyInfos);
  }

  @httpGet('/me', auth)
  private async getMe(@request() { session }: Request): Promise<Partial<TUserModel>> {
    return this.userService.getMe(session);
  }

  @httpPut('/', auth)
  private async update(
    @request() { session }: Request,
    @requestBody() userData: TUserUpdateInput
  ): Promise<StatusCodeResult> {
    const bodyInfos: TUserUpdateInput = {
      ...(userData.email && { email: userData.email }),
      ...(userData.name && { name: userData.name }),
      ...(userData.password && { password: userData.password }),
      ...(userData.document && { document: userData.document }),
      ...(userData.phone && { phone: userData.phone }),
    };

    await this.userService.updateUser(session, bodyInfos);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpPatch('/change-password', auth, validateUserStatus)
  private async changePassword(
    @request() { session }: Request,
    @requestBody() { actualPassword, newPassword }: ChangePasswordDTO
  ): Promise<StatusCodeResult> {
    const bodyInfos: ChangePasswordDTO = {
      newPassword,
      actualPassword,
    };

    await this.userService.changePassword(session, bodyInfos);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpPost('/validate-email', auth)
  private async verifyEmailToken(
    @request() { session }: Request,
    @requestBody() { verificationCode }: { verificationCode: string }
  ): Promise<StatusCodeResult> {
    await this.userService.validateEmail(session, verificationCode);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpPost('/resend-verification-code', auth)
  private async resendVerificationCode(@request() { session }: Request): Promise<StatusCodeResult> {
    await this.userService.resendVerificationCode(session);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpDelete('/', auth)
  private async deleteUser(@request() { session }: Request): Promise<StatusCodeResult> {
    await this.userService.removeUser(session);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpPost('/send-recovery-password-code')
  private async sendRecoveryPasswordCode(
    @request() { session }: Request,
    @requestBody() { email }: { email: string }
  ): Promise<StatusCodeResult> {
    await this.userService.sendRecoveryPasswordCode(session, email);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpPost('/recovery-password')
  private async recoveryPassword(
    @request() { session }: Request,
    @requestBody() { email, newPassword, verificationCode }: RecoveryPasswordDTO
  ): Promise<StatusCodeResult> {
    await this.userService.recoveryPassword(session, { email, newPassword, verificationCode });
    return this.statusCode(httpStatus.NO_CONTENT);
  }
}
