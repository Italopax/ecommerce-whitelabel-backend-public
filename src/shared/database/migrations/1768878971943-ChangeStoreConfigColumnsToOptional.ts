import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class ChangeStoreConfigColumnsToOptional1768880131176 implements MigrationInterface {
  private readonly tableName = 'storeConfig';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasTable = await queryRunner.hasTable(this.tableName);

    if (!hasTable) return;

    await queryRunner.changeColumns(this.tableName, [
      {
        oldColumn: new TableColumn({
          name: 'storeName',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'storeName',
          type: 'varchar',
          isNullable: true,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'logoUrl',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'logoUrl',
          type: 'varchar',
          isNullable: true,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'primaryColor',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'primaryColor',
          type: 'varchar',
          isNullable: true,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'secondaryColor',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'secondaryColor',
          type: 'varchar',
          isNullable: true,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'contactPhone',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'contactPhone',
          type: 'varchar',
          isNullable: true,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'contactEmail',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'contactEmail',
          type: 'varchar',
          isNullable: true,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'shippingFee',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'shippingFee',
          type: 'varchar',
          isNullable: true,
        }),
      },
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasTable = await queryRunner.hasTable(this.tableName);

    if (!hasTable) return;

    await queryRunner.changeColumns(this.tableName, [
      {
        oldColumn: new TableColumn({
          name: 'storeName',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'storeName',
          type: 'varchar',
          isNullable: false,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'logoUrl',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'logoUrl',
          type: 'varchar',
          isNullable: false,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'primaryColor',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'primaryColor',
          type: 'varchar',
          isNullable: false,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'secondaryColor',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'secondaryColor',
          type: 'varchar',
          isNullable: false,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'contactPhone',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'contactPhone',
          type: 'varchar',
          isNullable: false,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'contactEmail',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'contactEmail',
          type: 'varchar',
          isNullable: false,
        }),
      },
      {
        oldColumn: new TableColumn({
          name: 'shippingFee',
          type: 'varchar',
        }),
        newColumn: new TableColumn({
          name: 'shippingFee',
          type: 'varchar',
          isNullable: false,
        }),
      },
    ]);
  }
}
