import { Session } from '@src/shared/domain/interfaces';
import { TUserCreateInput, TUserModel, TUserUpdateInput } from '@src/shared/domain/models';
import { ChangePasswordDTO, RecoveryPasswordDTO } from '@src/shared/domain/types';

export interface IUserService {
  createUser(userData: TUserCreateInput): Promise<Partial<TUserModel>>;
  getMe({ userId }: Session): Promise<Partial<TUserModel>>;
  updateUser(session: Session, userData: TUserUpdateInput): Promise<void>;
  changePassword(session: Session, changePasswordDTO: ChangePasswordDTO): Promise<void>;
  validateEmail(session: Session, verificationCode: string): Promise<void>;
  resendVerificationCode(session: Session): Promise<void>;
  removeUser(session: Session): Promise<void>;
  sendRecoveryPasswordCode(session: Session, email: string): Promise<void>;
  recoveryPassword(
    sesion: Session,
    { email, verificationCode, newPassword }: RecoveryPasswordDTO
  ): Promise<void>;
}
