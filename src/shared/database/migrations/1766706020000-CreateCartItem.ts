import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { baseColumns } from '../config/base-columns';

export class CreateCartItem1766706020000 implements MigrationInterface {
  private readonly tableName = 'cartItem';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.getTable(this.tableName);

    if (tableExists) return;

    await queryRunner.createTable(
      new Table({
        name: this.tableName,
        columns: [
          {
            name: 'quantity',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'cartId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'productId',
            type: 'uuid',
            isNullable: false,
          },
          ...baseColumns,
        ],
        foreignKeys: [
          {
            columnNames: ['cartId'],
            referencedTableName: 'cart',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            columnNames: ['productId'],
            referencedTableName: 'product',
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
