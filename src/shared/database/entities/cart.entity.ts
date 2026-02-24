import { Column, Entity, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { Base } from '@src/shared/database/entities/base';
import { UserEntity, CartItemEntity } from './';

@Entity('cart')
export class CartEntity extends Base {
  @Column({ type: 'uuid' })
  public userId: string;

  @OneToOne(() => UserEntity, (user) => user.cart)
  @JoinColumn({ name: 'userId' })
  public user: UserEntity;

  @OneToMany(() => CartItemEntity, (cartItem) => cartItem.cart)
  public cartItems: CartItemEntity[];
}
