import { TAdminCreateInput, TAdminModel, TAdminUpdateInput } from '@src/shared/domain/models';
import { IAdminService } from '@src/shared/services/interface';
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
import { auth } from '@src/shared/utils/middlewares';

@controller('/admin')
export class AdminController extends BaseHttpController implements interfaces.Controller {
  constructor(@inject(TYPES.services.ADMIN_SERVICE) private readonly adminService: IAdminService) {
    super();
  }

  @httpPost('/', auth)
  private async create(@requestBody() adminData: TAdminCreateInput): Promise<Partial<TAdminModel>> {
    const bodyInfos: TAdminCreateInput = {
      email: adminData.email,
      name: adminData.name,
      password: adminData.password,
    };

    return this.adminService.createAdmin(bodyInfos);
  }

  @httpGet('/me', auth)
  private async getMe(@request() { session }: Request): Promise<Partial<TAdminModel>> {
    return this.adminService.getMe(session);
  }

  @httpPut('/', auth)
  private async update(
    @request() { session }: Request,
    @requestBody() adminData: TAdminUpdateInput
  ): Promise<StatusCodeResult> {
    const bodyInfos: TAdminUpdateInput = {
      email: adminData.email,
      name: adminData.name,
      password: adminData.password,
    };

    await this.adminService.updateAdmin(session, bodyInfos);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpPatch('/change-password', auth)
  private async changePassword(
    @request() { session }: Request,
    @requestBody() { actualPassword, newPassword }: ChangePasswordDTO
  ): Promise<StatusCodeResult> {
    const bodyInfos: ChangePasswordDTO = {
      newPassword,
      actualPassword,
    };

    await this.adminService.changePassword(session, bodyInfos);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpDelete('/', auth)
  private async deleteAdmin(
    @request() { session }: Request,
    @requestBody() { adminId }: { adminId: string }
  ): Promise<StatusCodeResult> {
    await this.adminService.removeAdmin(session, adminId);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpPost('/send-recovery-password-code')
  private async sendRecoveryPasswordCode(
    @request() { session }: Request,
    @requestBody() { email }: { email: string }
  ): Promise<StatusCodeResult> {
    await this.adminService.sendRecoveryPasswordCode(session, email);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpPost('/recovery-password')
  private async recoveryPassword(
    @request() { session }: Request,
    @requestBody() { email, newPassword, verificationCode }: RecoveryPasswordDTO
  ): Promise<StatusCodeResult> {
    await this.adminService.recoveryPassword(session, { email, newPassword, verificationCode });
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpGet('/all')
  private async listAll(@request() { session }: Request): Promise<Partial<TAdminModel>[]> {
    return this.adminService.listAll(session);
  }
}
