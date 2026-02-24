import { MigrationInterface, QueryRunner, TableUnique } from 'typeorm';

export class ChangeRelationshipBetweenUserAndAddresses1767494385411 implements MigrationInterface {
  private readonly tableName = 'address';
  private readonly columnName = 'userId';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);

    if (!table) return;

    const uniqueConstraintInAddressTable = table.uniques.find(
      (uq) => uq.columnNames.length === 1 && uq.columnNames[0] === this.columnName
    );

    if (uniqueConstraintInAddressTable) {
      await queryRunner.dropUniqueConstraint(this.tableName, uniqueConstraintInAddressTable);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable(this.tableName);

    if (!table) return;

    const uniqueConstraintInAddressTable = table.uniques.find(
      (uq) => uq.columnNames.length === 1 && uq.columnNames[0] === this.columnName
    );

    if (!uniqueConstraintInAddressTable) {
      await queryRunner.createUniqueConstraint(
        this.tableName,
        new TableUnique({
          name: `UQ_${this.tableName}_${this.columnName}`,
          columnNames: [this.columnName],
        })
      );
    }
  }
}
