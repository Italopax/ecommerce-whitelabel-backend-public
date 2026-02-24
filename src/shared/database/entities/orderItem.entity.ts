import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Base } from '@src/shared/database/entities/base';
import { ProductEntity } from './product.entity';
import { OrderEntity } from './order.entity';

@Entity('orderItem')
export class OrderItemEntity extends Base {
  @Column({ type: 'varchar' })
  public unitPrice: string;

  @Column({ type: 'integer' })
  public quantity: number;

  @Column({ type: 'uuid' })
  public productId: string;

  @ManyToOne(() => ProductEntity, (product) => product.orderItems)
  @JoinColumn({ name: 'productId' })
  public product: ProductEntity;

  @Column({ type: 'uuid' })
  public orderId: string;

  @ManyToOne(() => OrderEntity, (order) => order.orderItems)
  @JoinColumn({ name: 'orderId' })
  public order: OrderEntity;
}
