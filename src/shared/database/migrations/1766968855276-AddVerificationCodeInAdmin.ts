import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddVerificationCodeInAdmin1766968855276 implements MigrationInterface {
  private readonly tableName = 'admin';
  private readonly columnName = 'verificationCode';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasTable = await queryRunner.hasTable(this.tableName);

    if (!hasTable) return;

    const hasColumn = await queryRunner.hasColumn(this.tableName, this.columnName);

    if (!hasColumn) {
      await queryRunner.addColumn(
        this.tableName,
        new TableColumn({
          name: this.columnName,
          type: 'varchar',
          isNullable: true,
        })
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasTable = await queryRunner.hasTable(this.tableName);
    if (!hasTable) return;

    const hasColumn = await queryRunner.hasColumn(this.tableName, this.columnName);
    if (hasColumn) await queryRunner.dropColumn(this.tableName, this.columnName);
  }
}
