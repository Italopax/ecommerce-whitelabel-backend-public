import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { baseColumns } from '../config/base-columns';

export class CreateCart1766706010000 implements MigrationInterface {
  private readonly tableName = 'cart';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.getTable(this.tableName);

    if (tableExists) return;

    await queryRunner.createTable(
      new Table({
        name: this.tableName,
        columns: [
          {
            name: 'userId',
            type: 'uuid',
            isNullable: false,
            isUnique: true,
          },
          ...baseColumns,
        ],
        foreignKeys: [
          {
            columnNames: ['userId'],
            referencedTableName: 'user',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.getTable(this.tableName);

    if (!tableExists) return;

    await queryRunner.dropTable(this.tableName);
  }
}
