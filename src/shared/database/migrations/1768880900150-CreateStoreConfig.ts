import { MigrationInterface, QueryRunner } from 'typeorm';
import { StoreConfigEntity } from '../entities';

export class CreateStoreConfig1768960940092 implements MigrationInterface {
  private readonly tableName = 'storeConfig';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const alreadyHasTable = await queryRunner.hasTable(this.tableName);

    if (!alreadyHasTable) return;

    const newRow = new StoreConfigEntity();
    await queryRunner.manager.save(newRow);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const alreadyHasTable = await queryRunner.hasTable(this.tableName);

    if (!alreadyHasTable) return;

    await queryRunner.manager.clear(StoreConfigEntity);
  }
}
