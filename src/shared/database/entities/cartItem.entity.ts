import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Base } from '@src/shared/database/entities/base';
import { CartEntity } from './cart.entity';
import { ProductEntity } from './product.entity';

@Entity('cartItem')
export class CartItemEntity extends Base {
  @Column({ type: 'integer' })
  public quantity: number;

  @Column({ type: 'uuid' })
  public cartId: string;

  @ManyToOne(() => CartEntity, (cart) => cart.cartItems)
  @JoinColumn({ name: 'cartId' })
  public cart: CartEntity;

  @Column({ type: 'uuid' })
  public productId: string;

  @ManyToOne(() => ProductEntity, (product) => product.cartItems)
  @JoinColumn({ name: 'productId' })
  public product: ProductEntity;
}
