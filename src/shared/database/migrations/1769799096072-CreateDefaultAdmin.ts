import { MigrationInterface, QueryRunner } from 'typeorm';
import { AdminEntity } from '../entities';
import { EncryptionAdapter } from '@src/shared/adapters';

export class CreateDefaultAdmin1768960940092 implements MigrationInterface {
  private readonly tableName = 'admin';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const alreadyHasTable = await queryRunner.hasTable(this.tableName);

    if (!alreadyHasTable) return;

    const hashPassword = new EncryptionAdapter().generateHash('default');
    const newRow = new AdminEntity();

    newRow.name = 'Default';
    newRow.email = 'email@gmail.com';
    newRow.password = hashPassword;

    await queryRunner.manager.save(newRow);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const alreadyHasTable = await queryRunner.hasTable(this.tableName);

    if (!alreadyHasTable) return;

    await queryRunner.manager.clear(AdminEntity);
  }
}
