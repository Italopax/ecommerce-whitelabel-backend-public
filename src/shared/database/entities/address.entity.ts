import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Base } from '@src/shared/database/entities/base';
import { UserEntity } from './';

@Entity('address')
export class AddressEntity extends Base {
  @Column({ type: 'varchar' })
  public street: string;

  @Column({ type: 'varchar' })
  public number: string;

  @Column({ type: 'varchar' })
  public neighborhood: string;

  @Column({ type: 'varchar' })
  public complement: string;

  @Column({ type: 'varchar' })
  public city: string;

  @Column({ type: 'varchar' })
  public state: string;

  @Column({ type: 'varchar' })
  public zipCode: string;

  @Column({ type: 'uuid' })
  public userId: string;

  @ManyToOne(() => UserEntity, (user) => user.addresses)
  @JoinColumn({ name: 'userId' })
  public user: UserEntity;
}
