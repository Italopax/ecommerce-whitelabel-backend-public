import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class UpdateUser1766703695618 implements MigrationInterface {
  private readonly tableName = 'user';
  private readonly documentColumn = 'document';
  private readonly phoneColumn = 'phone';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasTable = await queryRunner.hasTable(this.tableName);

    if (!hasTable) return;

    const hasDocumentColumn = await queryRunner.hasColumn(this.tableName, this.documentColumn);
    const hasPhoneColumn = await queryRunner.hasColumn(this.tableName, this.phoneColumn);

    if (!hasDocumentColumn) {
      await queryRunner.addColumn(
        this.tableName,
        new TableColumn({
          name: this.documentColumn,
          type: 'varchar',
          length: '255',
          isNullable: true,
        })
      );
    }

    if (!hasPhoneColumn) {
      await queryRunner.addColumn(
        this.tableName,
        new TableColumn({
          name: this.phoneColumn,
          type: 'varchar',
          length: '255',
          isNullable: true,
        })
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasTable = await queryRunner.hasTable(this.tableName);

    if (!hasTable) return;

    const hasDocumentColumn = await queryRunner.hasColumn(this.tableName, this.documentColumn);
    const hasPhoneColumn = await queryRunner.hasColumn(this.tableName, this.phoneColumn);

    if (hasDocumentColumn) {
      await queryRunner.dropColumn(this.tableName, this.documentColumn);
    }

    if (hasPhoneColumn) {
      await queryRunner.dropColumn(this.tableName, this.phoneColumn);
    }
  }
}
