import { TAdminCreateInput, TAdminModel, TAdminUpdateInput } from '@src/shared/domain/models';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { IAdminRepository } from '@src/shared/database/repositories/interfaces';
import { BadRequest, Errors } from '@src/shared/utils/errors';
import { validateEmail } from '@src/shared/utils';
import { EmailAdaptor, EncryptionAdapter } from '@src/shared/adapters';
import { Session } from '@src/shared/domain/interfaces';
import { Not } from 'typeorm';
import { ChangePasswordDTO, RecoveryPasswordDTO } from '@src/shared/domain/types';
import { IAdminService } from './interface';

@injectable()
export class AdminService implements IAdminService {
  constructor(
    @inject(TYPES.repositories.ADMIN_REPOSITORY) private readonly adminRepository: IAdminRepository,
    @inject(TYPES.adapters.EMAIL_ADAPTER) private readonly emailAdapter: EmailAdaptor,
    @inject(TYPES.adapters.ENCRYPTION_ADAPTER) private readonly encryptionAdapter: EncryptionAdapter
  ) {}

  public async createAdmin(adminData: TAdminCreateInput): Promise<Partial<TAdminModel>> {
    if (!validateEmail(adminData.email) || !adminData.name || !adminData.password) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const adminAlreadyExist = await this.adminRepository.selectOne({ email: adminData.email });
    if (adminAlreadyExist) {
      throw new BadRequest(Errors.USER_ALREADY_CREATED);
    }

    const hashPassword = this.encryptionAdapter.generateHash(adminData.password);

    return this.adminRepository.create(
      {
        ...adminData,
        password: hashPassword,
      },
      { name: true, email: true }
    );
  }

  public async getMe({ adminId }: Session): Promise<Partial<TAdminModel>> {
    if (!adminId) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const admin = await this.adminRepository.selectOne(
      { id: adminId },
      { name: true, email: true }
    );

    if (!admin) {
      throw new BadRequest(Errors.USER_NOT_FOUND);
    }

    return admin;
  }

  public async updateAdmin(session: Session, adminData: TAdminUpdateInput): Promise<void> {
    const { adminId } = session;

    const withoutFieldToUpdate = Object.keys(adminData).length === 0;
    if (withoutFieldToUpdate) throw new BadRequest(Errors.INVALID_PARAMS);

    if (adminData.email && !validateEmail(adminData.email))
      throw new BadRequest(Errors.INVALID_EMAIL);

    const admin = await this.adminRepository.selectOne(
      { id: adminId },
      { name: true, email: true }
    );

    if (!admin) throw new BadRequest(Errors.USER_NOT_FOUND);

    const isSameAdminData = Object.keys(adminData).every((key: string): boolean => {
      const keyField = key as unknown as keyof TAdminUpdateInput;
      return adminData[keyField] === admin[keyField];
    });

    if (isSameAdminData) throw new BadRequest(Errors.DATA_SENT_IS_SAME_AS_ACTUAL_DATA);

    if (adminData.email && adminData.email !== admin.email) {
      const emailAlreadyUsed = await this.adminRepository.selectOne({
        email: adminData.email,
        id: Not(admin.id),
      });

      if (emailAlreadyUsed) throw new BadRequest(Errors.USER_ALREADY_CREATED);
    }

    const adminNewData: TAdminUpdateInput = {
      ...(adminData.name && { name: adminData.name }),
      ...(adminData.email && { email: adminData.email }),
    };

    await this.adminRepository.update(adminId, adminNewData);
  }

  public async changePassword(
    session: Session,
    changePasswordDTO: ChangePasswordDTO
  ): Promise<void> {
    const { adminId } = session;

    if (!changePasswordDTO.actualPassword || !changePasswordDTO.newPassword)
      throw new BadRequest(Errors.INVALID_PARAMS);

    const admin = await this.adminRepository.selectOne({ id: adminId }, { password: true });

    if (!admin) throw new BadRequest(Errors.USER_NOT_FOUND);

    const actualPasswordSent = this.encryptionAdapter.generateHash(
      changePasswordDTO.actualPassword
    );
    const actualPasswordIsIncorrect = admin.password !== actualPasswordSent;

    if (actualPasswordIsIncorrect) throw new BadRequest(Errors.INVALID_PASSWORD);

    const newPasswordHash = this.encryptionAdapter.generateHash(changePasswordDTO.newPassword);

    await this.adminRepository.update(adminId, { password: newPasswordHash });
  }

  public async removeAdmin(session: Session, adminId: string): Promise<void> {
    if (!adminId) throw new BadRequest(Errors.INVALID_PARAMS);

    const admin = await this.adminRepository.selectOne({ id: adminId }, { id: true, email: true });

    if (!admin) throw new BadRequest(Errors.USER_NOT_FOUND);

    await this.adminRepository.softDelete(admin.id);
  }

  public async sendRecoveryPasswordCode(_session: Session, email: string): Promise<void> {
    if (!email) throw new BadRequest(Errors.INVALID_PARAMS);

    if (!validateEmail(email)) throw new BadRequest(Errors.INVALID_EMAIL);

    const admin = await this.adminRepository.selectOne({ email }, { id: true, email: true });

    if (!admin) throw new BadRequest(Errors.USER_NOT_FOUND);

    const { code, codeHash } = this.generateEmailVerificationCode();

    await this.sendUserEmailVerificationCode(admin.email, code);

    await this.adminRepository.update(admin.id, {
      verificationCode: codeHash,
    });
  }

  public async recoveryPassword(
    sesion: Session,
    { email, verificationCode, newPassword }: RecoveryPasswordDTO
  ): Promise<void> {
    if (!email || !verificationCode || !newPassword) throw new BadRequest(Errors.INVALID_PARAMS);

    if (!validateEmail(email)) throw new BadRequest(Errors.INVALID_EMAIL);

    const admin = await this.adminRepository.selectOne(
      { email },
      { id: true, verificationCode: true }
    );

    if (!admin) throw new BadRequest(Errors.USER_NOT_FOUND);

    const verificationCodeInvalid =
      admin.verificationCode !== this.encryptionAdapter.generateHash(verificationCode);

    if (verificationCodeInvalid) throw new BadRequest(Errors.INCORRECT_CODE);

    const newPasswordHash = this.encryptionAdapter.generateHash(newPassword);

    await this.adminRepository.update(admin.id, { password: newPasswordHash });
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async listAll(_session: Session): Promise<Partial<TAdminModel>[]> {
    const admins = await this.adminRepository.selectMany(
      {},
      {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      }
    );

    return admins;
  }

  private generateEmailVerificationCode(): { code: string; codeHash: string } {
    const verificationCode = String(Math.floor(Math.random() * 1000000));
    const verificationCodeHash = this.encryptionAdapter.generateHash(verificationCode);

    return {
      code: verificationCode,
      codeHash: verificationCodeHash,
    };
  }

  private async sendUserEmailVerificationCode(adminEmail: string, verificationCode: string) {
    try {
      await this.emailAdapter.sendEmail({
        destinyEmail: adminEmail,
        title: 'Email de verificação de email.',
        text: `Seu código de verificação é: ${verificationCode}`,
      });
    } catch (error) {
      throw new BadRequest(Errors.EMAIL_SENDING_ERROR);
    }
  }
}
