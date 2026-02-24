import { AdminEntity } from '@src/shared/database/entities';
import { SelectAdminAttributes, TAdminModel } from '@src/shared/domain/models';
import { FindOptionsWhere } from 'typeorm';

export interface IAdminRepository {
  selectOne(
    where: FindOptionsWhere<AdminEntity>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel>;
  selectOneOrFail(
    where: FindOptionsWhere<AdminEntity>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel>;
  selectMany(
    where: FindOptionsWhere<AdminEntity>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel[]>;
  create(
    admin: Partial<TAdminModel>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel>;
  update(
    adminId: string,
    updateData: Partial<TAdminModel>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel>;
  softDelete(adminId: string): Promise<void>;
  checkAdminByWhere(admin: Partial<TAdminModel>): Promise<boolean>;
}
