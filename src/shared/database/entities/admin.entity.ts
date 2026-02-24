import { Column, Entity } from 'typeorm';
import { Base } from '@src/shared/database/entities/base';

@Entity('admin')
export class AdminEntity extends Base {
  @Column({ type: 'varchar' })
  public name: string;

  @Column({ type: 'varchar' })
  public email: string;

  @Column({ type: 'varchar' })
  public password: string;

  @Column({ type: 'varchar' })
  public verificationCode: string;
}
