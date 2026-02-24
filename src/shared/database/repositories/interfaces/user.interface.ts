import { UserEntity } from '@src/shared/database/entities';
import { SelectUserAttributes, TUserModel } from '@src/shared/domain/models';
import { FindOptionsWhere } from 'typeorm';

export interface IUserRepository {
  selectOne(
    where: FindOptionsWhere<UserEntity>,
    selectAttributes?: SelectUserAttributes
  ): Promise<TUserModel>;
  selectOneOrFail(
    where: FindOptionsWhere<UserEntity>,
    selectAttributes?: SelectUserAttributes
  ): Promise<TUserModel>;
  selectMany(
    where: FindOptionsWhere<UserEntity>,
    selectAttributes?: SelectUserAttributes
  ): Promise<TUserModel[]>;
  create(user: Partial<TUserModel>, selectAttributes?: SelectUserAttributes): Promise<TUserModel>;
  update(
    userId: string,
    updateData: Partial<TUserModel>,
    selectAttributes?: SelectUserAttributes
  ): Promise<TUserModel>;
  softDelete(userId: string): Promise<void>;
  checkUserByWhere(user: Partial<TUserModel>): Promise<boolean>;
}
