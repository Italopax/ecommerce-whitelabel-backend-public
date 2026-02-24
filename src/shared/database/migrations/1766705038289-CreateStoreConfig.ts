import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { baseColumns } from '../config/base-columns';

export class CreateStoreConfig1766705038289 implements MigrationInterface {
  private readonly tableName = 'storeConfig';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.getTable(this.tableName);

    if (tableExists) return;

    await queryRunner.createTable(
      new Table({
        name: this.tableName,
        columns: [
          {
            name: 'storeName',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'logoUrl',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'primaryColor',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'secondaryColor',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'contactPhone',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'contactEmail',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'shippingFee',
            type: 'varchar',
            isNullable: false,
          },
          ...baseColumns,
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
