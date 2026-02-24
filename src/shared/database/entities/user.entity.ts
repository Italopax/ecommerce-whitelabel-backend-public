import { Column, Entity, OneToMany, OneToOne } from 'typeorm';
import { Base } from '@src/shared/database/entities/base';
import { UserStatus } from '@src/shared/domain/enums';
import { AddressEntity } from './address.entity';
import { OrderEntity } from './order.entity';
import { CartEntity } from './cart.entity';

@Entity('user')
export class UserEntity extends Base {
  @Column({ type: 'varchar' })
  public name: string;

  @Column({ type: 'varchar' })
  public document: string;

  @Column({ type: 'varchar' })
  public email: string;

  @Column({ type: 'varchar' })
  public phone: string;

  @Column({ type: 'varchar' })
  public password: string;

  @Column({ type: 'enum', enum: UserStatus })
  public status: UserStatus;

  @Column({ type: 'varchar' })
  public verificationCode: string;

  @OneToMany(() => AddressEntity, (address) => address.user)
  public addresses: AddressEntity[];

  @OneToOne(() => CartEntity, (cart) => cart.user)
  public cart: CartEntity;

  @OneToMany(() => OrderEntity, (order) => order.user)
  public orders: OrderEntity[];
}
