import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { baseColumns } from '../config/base-columns';

export class CreateOrderItem1766706040000 implements MigrationInterface {
  private readonly tableName = 'orderItem';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.getTable(this.tableName);

    if (tableExists) return;

    await queryRunner.createTable(
      new Table({
        name: this.tableName,
        columns: [
          {
            name: 'unitPrice',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'quantity',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'productId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'orderId',
            type: 'uuid',
            isNullable: false,
          },
          ...baseColumns,
        ],
        foreignKeys: [
          {
            columnNames: ['productId'],
            referencedTableName: 'product',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            columnNames: ['orderId'],
            referencedTableName: 'order',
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
