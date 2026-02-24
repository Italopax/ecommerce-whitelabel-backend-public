import { Column, Entity } from 'typeorm';
import { Base } from '@src/shared/database/entities/base';

@Entity('storeConfig')
export class StoreConfigEntity extends Base {
  @Column({ type: 'varchar' })
  public storeName: string;

  @Column({ type: 'varchar' })
  public description: string;

  @Column({ type: 'varchar' })
  public logoUrl: string;

  @Column({ type: 'varchar' })
  public primaryColor: string;

  @Column({ type: 'varchar' })
  public secondaryColor: string;

  @Column({ type: 'varchar' })
  public contactPhone: string;

  @Column({ type: 'varchar' })
  public contactEmail: string;

  @Column({ type: 'varchar' })
  public shippingFee: string;
}
