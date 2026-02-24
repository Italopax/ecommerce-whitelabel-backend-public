import {
  newUserSchema,
  TUserCreateInput,
  TUserModel,
  TUserUpdateInput,
} from '@src/shared/domain/models';
import { ICartService, IUserService } from './interface';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { IUserRepository } from '@src/shared/database/repositories/interfaces';
import { BadRequest, Errors } from '@src/shared/utils/errors';
import { validateDocument, validateEmail, validatePhone } from '@src/shared/utils';
import { EmailAdaptor, EncryptionAdapter } from '@src/shared/adapters';
import { Session } from '@src/shared/domain/interfaces';
import { UserStatus } from '@src/shared/domain/enums';
import { Not } from 'typeorm';
import { ChangePasswordDTO, RecoveryPasswordDTO } from '@src/shared/domain/types';

@injectable()
export class UserService implements IUserService {
  constructor(
    @inject(TYPES.repositories.USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @inject(TYPES.adapters.EMAIL_ADAPTER) private readonly emailAdapter: EmailAdaptor,
    @inject(TYPES.adapters.ENCRYPTION_ADAPTER)
    private readonly encryptionAdapter: EncryptionAdapter,
    @inject(TYPES.services.CART_SERVICE) private readonly cartService: ICartService
  ) {}

  public async createUser(userData: TUserCreateInput): Promise<Partial<TUserModel>> {
    this.validateUserData(userData, { needAllFields: true });

    const userAlreadyExist = await this.userRepository.selectOne({ email: userData.email });
    if (userAlreadyExist) {
      throw new BadRequest(Errors.USER_ALREADY_CREATED);
    }

    const hashPassword = this.encryptionAdapter.generateHash(userData.password);
    const { code, codeHash } = this.generateEmailVerificationCode();

    await this.sendUserEmailVerificationCode(userData.email, code);

    const userCreated = await this.userRepository.create(
      {
        ...userData,
        status: UserStatus.ACTIVE,
        verificationCode: codeHash,
        password: hashPassword,
      },
      { name: true, email: true, status: true, id: true, document: true, phone: true }
    );

    await this.cartService.createCart({ userId: userCreated.id });

    return userCreated;
  }

  public async getMe({ userId }: Session): Promise<Partial<TUserModel>> {
    if (!userId) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const user = await this.userRepository.selectOne(
      { id: userId },
      { name: true, email: true, document: true, phone: true, status: true }
    );

    if (!user) {
      throw new BadRequest(Errors.USER_NOT_FOUND);
    }

    return user;
  }

  public async updateUser(session: Session, userData: TUserUpdateInput): Promise<void> {
    const { userId } = session;

    this.validateUserData(userData, { needAllFields: false });

    const user = await this.userRepository.selectOne(
      { id: userId },
      { name: true, email: true, document: true, phone: true }
    );

    if (!user) throw new BadRequest(Errors.USER_NOT_FOUND);

    const isSameUserData = Object.keys(userData).every((key: string): boolean => {
      const keyField = key as unknown as keyof TUserUpdateInput;
      return userData[keyField] === user[keyField];
    });

    if (isSameUserData) throw new BadRequest(Errors.DATA_SENT_IS_SAME_AS_ACTUAL_DATA);

    if (userData.email && userData.email !== user.email) {
      const emailAlreadyUsed = await this.userRepository.selectOne({
        email: userData.email,
        id: Not(user.id),
      });
      if (emailAlreadyUsed) throw new BadRequest(Errors.USER_ALREADY_CREATED);
    }

    const userNewData: TUserUpdateInput = {
      ...(userData.name && { name: userData.name }),
      ...(userData.document && { document: userData.document }),
      ...(userData.phone && { phone: userData.phone }),
    };

    if (userData.email) {
      const { code, codeHash } = this.generateEmailVerificationCode();
      await this.sendUserEmailVerificationCode(userData.email, code);

      userNewData.email = userData.email;
      // userNewData.status = UserStatus.PENDING_VALIDATION;
      userNewData.verificationCode = codeHash;
    }

    await this.userRepository.update(userId, userNewData);
  }

  public async changePassword(
    session: Session,
    changePasswordDTO: ChangePasswordDTO
  ): Promise<void> {
    const { userId } = session;

    if (!changePasswordDTO.actualPassword || !changePasswordDTO.newPassword)
      throw new BadRequest(Errors.INVALID_PARAMS);

    const user = await this.userRepository.selectOne({ id: userId }, { password: true });

    if (!user) throw new BadRequest(Errors.USER_NOT_FOUND);

    const actualPasswordSent = this.encryptionAdapter.generateHash(
      changePasswordDTO.actualPassword
    );
    const actualPasswordIsIncorrect = user.password !== actualPasswordSent;

    if (actualPasswordIsIncorrect) throw new BadRequest(Errors.INVALID_PASSWORD);

    const newPasswordHash = this.encryptionAdapter.generateHash(changePasswordDTO.newPassword);

    await this.userRepository.update(userId, { password: newPasswordHash });
  }

  public async validateEmail(session: Session, verificationCode: string): Promise<void> {
    const { userId } = session;

    const user = await this.userRepository.selectOne(
      { id: userId },
      { id: true, verificationCode: true, email: true, status: true }
    );

    if (!user) throw new BadRequest(Errors.USER_NOT_FOUND);

    if (user.status !== UserStatus.PENDING_VALIDATION)
      throw new BadRequest(Errors.USER_CANT_VALIDATE_EMAIL_ON_THIS_STATUS);

    const verificationCodeInvalid =
      user.verificationCode !== this.encryptionAdapter.generateHash(verificationCode);
    if (verificationCodeInvalid) throw new BadRequest(Errors.INCORRECT_CODE);

    await this.userRepository.update(user.id, {
      status: UserStatus.ACTIVE,
      verificationCode: null,
    });
  }

  public async resendVerificationCode(session: Session): Promise<void> {
    const { userId } = session;

    const user = await this.userRepository.selectOne(
      { id: userId },
      { id: true, email: true, status: true }
    );

    if (!user) throw new BadRequest(Errors.USER_NOT_FOUND);

    if (user.status !== UserStatus.PENDING_VALIDATION)
      throw new BadRequest(Errors.CANT_SEND_VERIFICATION_CODE_ON_THIS_STATUS);

    const { code, codeHash } = this.generateEmailVerificationCode();

    await this.sendUserEmailVerificationCode(user.email, code);

    await this.userRepository.update(user.id, { verificationCode: codeHash });
  }

  public async removeUser(session: Session): Promise<void> {
    const { userId } = session;

    if (!userId) throw new BadRequest(Errors.INVALID_PARAMS);

    const user = await this.userRepository.selectOne(
      { id: userId },
      { id: true, email: true, status: true }
    );

    if (!user) throw new BadRequest(Errors.USER_NOT_FOUND);

    await this.userRepository.softDelete(user.id);
  }

  public async sendRecoveryPasswordCode(_session: Session, email: string): Promise<void> {
    if (!email) throw new BadRequest(Errors.INVALID_PARAMS);

    if (!validateEmail(email)) throw new BadRequest(Errors.INVALID_EMAIL);

    const user = await this.userRepository.selectOne({ email }, { id: true, email: true });

    if (!user) throw new BadRequest(Errors.USER_NOT_FOUND);

    const { code, codeHash } = this.generateEmailVerificationCode();

    await this.sendUserEmailVerificationCode(user.email, code);

    await this.userRepository.update(user.id, {
      verificationCode: codeHash,
      status: UserStatus.PENDING_VALIDATION,
    });
  }

  public async recoveryPassword(
    sesion: Session,
    { email, verificationCode, newPassword }: RecoveryPasswordDTO
  ): Promise<void> {
    if (!email || !verificationCode || !newPassword) throw new BadRequest(Errors.INVALID_PARAMS);

    if (!validateEmail(email)) throw new BadRequest(Errors.INVALID_EMAIL);

    const user = await this.userRepository.selectOne(
      { email },
      { id: true, verificationCode: true, status: true }
    );

    if (!user) throw new BadRequest(Errors.USER_NOT_FOUND);

    if (user.status !== UserStatus.PENDING_VALIDATION)
      throw new BadRequest(Errors.USER_CANT_RECOVERY_PASSWORD_ON_THIS_STATUS);

    const verificationCodeInvalid =
      user.verificationCode !== this.encryptionAdapter.generateHash(verificationCode);
    if (verificationCodeInvalid) throw new BadRequest(Errors.INCORRECT_CODE);

    const newPasswordHash = this.encryptionAdapter.generateHash(newPassword);

    await this.userRepository.update(user.id, { password: newPasswordHash });
  }

  private validateUserData(userData: TUserUpdateInput, options: { needAllFields: boolean }): void {
    const { needAllFields } = options;
    let hasInvalidParams: boolean = false;
    let hasRequiredFieldMissing: boolean = false;

    const withoutFieldToUpdate = Object.keys(userData).length === 0;

    if (needAllFields) {
      const requiredFields = Object.keys(newUserSchema);
      hasRequiredFieldMissing = !requiredFields.every(
        (field) => userData[field as keyof TUserCreateInput]
      );
    }

    const hasInvalidEmail = userData.email ? !validateEmail(userData.email) : false;
    const hasInvalidPhone = userData.phone ? !validatePhone(userData.phone) : false;
    const hasInvalidDocument = userData.document ? !validateDocument(userData.document) : false;

    hasInvalidParams =
      withoutFieldToUpdate ||
      hasRequiredFieldMissing ||
      hasInvalidEmail ||
      hasInvalidPhone ||
      hasInvalidDocument;

    if (hasInvalidParams) throw new BadRequest(Errors.INVALID_PARAMS);
  }

  private generateEmailVerificationCode(): { code: string; codeHash: string } {
    const verificationCode = String(Math.floor(Math.random() * 1000000));
    const verificationCodeHash = this.encryptionAdapter.generateHash(verificationCode);

    return {
      code: verificationCode,
      codeHash: verificationCodeHash,
    };
  }

  private async sendUserEmailVerificationCode(userEmail: string, verificationCode: string) {
    try {
      await this.emailAdapter.sendEmail({
        destinyEmail: userEmail,
        title: 'Email de verificação de email.',
        text: `Seu código de verificação é: ${verificationCode}`,
      });
    } catch (error) {
      throw new BadRequest(Errors.EMAIL_SENDING_ERROR);
    }
  }
}
