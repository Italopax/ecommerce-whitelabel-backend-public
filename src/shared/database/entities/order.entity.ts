import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { Base } from '@src/shared/database/entities/base';
import { UserEntity, OrderItemEntity } from './';
import { OrderStatus } from '@src/shared/domain/enums';

@Entity('order')
export class OrderEntity extends Base {
  @Column({ type: 'enum', enum: OrderStatus })
  public status: OrderStatus;

  @Column({ type: 'varchar' })
  public totalAmount: string;

  @Column({ type: 'varchar' })
  public shippingCost: string;

  @Column({ type: 'jsonb', nullable: true })
  public deliveryAddress: Record<string, any>;

  @Column({ type: 'uuid' })
  public userId: string;

  @ManyToOne(() => UserEntity, (user) => user.orders)
  @JoinColumn({ name: 'userId' })
  public user: UserEntity;

  @OneToMany(() => OrderItemEntity, (orderItem) => orderItem.order)
  public orderItems: OrderItemEntity[];
}
