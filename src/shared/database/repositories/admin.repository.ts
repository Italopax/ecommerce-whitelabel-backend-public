import { SelectAdminAttributes, TAdminModel } from '@src/shared/domain/models';
import { IAdminRepository } from './interfaces';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { AdminEntity } from '../entities';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';

@injectable()
export class AdminRepository implements IAdminRepository {
  private readonly repository: Repository<AdminEntity>;

  constructor(@inject(TYPES.DATABASE_SOURCE) private readonly databaseSource: DataSource) {
    this.repository = this.databaseSource.getRepository(AdminEntity);
  }

  public async selectOne(
    where: FindOptionsWhere<AdminEntity>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel> {
    return this.repository.findOne({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectOneOrFail(
    where: FindOptionsWhere<AdminEntity>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel> {
    return this.repository.findOneOrFail({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async selectMany(
    where: FindOptionsWhere<AdminEntity>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel[]> {
    return this.repository.find({
      where,
      ...(selectAttributes && { select: { ...selectAttributes } }),
    });
  }

  public async create(
    admin: Partial<TAdminModel>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel> {
    const adminObject = this.repository.create(admin);
    const { id } = await this.repository.save(adminObject);

    return this.selectOne({ id }, selectAttributes);
  }

  public async update(
    adminId: string,
    updateData: Partial<TAdminModel>,
    selectAttributes?: SelectAdminAttributes
  ): Promise<TAdminModel> {
    await this.repository.update(adminId, updateData);
    return this.selectOne({ id: adminId }, selectAttributes);
  }

  public async softDelete(adminId: string): Promise<void> {
    await this.repository.softDelete({ id: adminId });
  }

  public async checkAdminByWhere(admin: Partial<TAdminModel>): Promise<boolean> {
    return this.repository.exists({ where: admin });
  }
}
