import { Column, Entity, OneToMany } from 'typeorm';
import { Base } from '@src/shared/database/entities/base';
import { OrderItemEntity } from './orderItem.entity';
import { CartItemEntity } from './cartItem.entity';

@Entity('product')
export class ProductEntity extends Base {
  @Column({ type: 'varchar' })
  public name: string;

  @Column({ type: 'varchar' })
  public description: string;

  @Column({ type: 'varchar' })
  public price: string;

  @Column({ type: 'integer' })
  public quantity: number;

  @Column({ type: 'varchar' })
  public imageUrl: string;

  @OneToMany(() => OrderItemEntity, (orderItem) => orderItem.product)
  public orderItems: OrderItemEntity[];

  @OneToMany(() => CartItemEntity, (cartItem) => cartItem.product)
  public cartItems: CartItemEntity[];
}
