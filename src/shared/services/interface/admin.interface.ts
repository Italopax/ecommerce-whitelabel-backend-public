import { Session } from '@src/shared/domain/interfaces';
import { TAdminCreateInput, TAdminModel, TAdminUpdateInput } from '@src/shared/domain/models';
import { ChangePasswordDTO, RecoveryPasswordDTO } from '@src/shared/domain/types';

export interface IAdminService {
  createAdmin(adminData: TAdminCreateInput): Promise<Partial<TAdminModel>>;
  getMe({ adminId }: Session): Promise<Partial<TAdminModel>>;
  updateAdmin(session: Session, adminData: TAdminUpdateInput): Promise<void>;
  changePassword(session: Session, changePasswordDTO: ChangePasswordDTO): Promise<void>;
  removeAdmin(session: Session, adminId: string): Promise<void>;
  sendRecoveryPasswordCode(session: Session, email: string): Promise<void>;
  recoveryPassword(
    session: Session,
    { email, verificationCode, newPassword }: RecoveryPasswordDTO
  ): Promise<void>;
  listAll(session: Session): Promise<Partial<TAdminModel>[]>;
}
