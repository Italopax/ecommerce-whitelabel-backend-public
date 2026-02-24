import {
  newOrderItemSchema,
  TOrderItemCreateInput,
  TOrderItemModel,
} from '@src/shared/domain/models';
import { IOrderItemService } from './interface';
import { inject, injectable } from 'inversify';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { IOrderItemRepository } from '@src/shared/database/repositories/interfaces';
import { BadRequest, Errors } from '@src/shared/utils/errors';
import { Session } from '@src/shared/domain/interfaces';

@injectable()
export class OrderItemService implements IOrderItemService {
  constructor(
    @inject(TYPES.repositories.ORDER_ITEM_REPOSITORY)
    private readonly orderItemRepository: IOrderItemRepository
  ) {}

  public async createOrderItemBulk(
    session: Session,
    orderItemDatas: TOrderItemCreateInput[]
  ): Promise<void> {
    if (!session.userId) throw new BadRequest(Errors.INVALID_PARAMS);

    orderItemDatas.forEach((orderItemData) => {
      this.validateOrderItemData(orderItemData, { needAllFields: true });
    });

    Promise.all(
      orderItemDatas.map(async (orderItemData) => {
        return this.orderItemRepository.checkOrderItemByWhere({
          productId: orderItemData.productId,
          orderId: orderItemData.orderId,
        });
      })
    ).catch(() => {
      throw new BadRequest(Errors.ORDER_ITEM_ALREADY_EXISTS);
    });

    await this.orderItemRepository.createBulk(
      orderItemDatas.map((data) => {
        return {
          productId: data.productId,
          orderId: data.orderId,
          quantity: data.quantity,
          unitPrice: data.unitPrice,
        };
      })
    );
  }

  public async getOrderItemsByOrderId(
    session: Session,
    orderId: string
  ): Promise<Partial<TOrderItemModel>[]> {
    if (!session.userId || !orderId) {
      throw new BadRequest(Errors.INVALID_PARAMS);
    }

    const orderItems = await this.orderItemRepository.selectMany(
      { orderId },
      {
        selectAttributes: {
          id: true,
          productId: true,
          orderId: true,
          quantity: true,
          unitPrice: true,
        },
      }
    );

    if (!orderItems.length) {
      throw new BadRequest(Errors.ORDER_ITEMS_NOT_FOUND);
    }

    return orderItems;
  }

  private validateOrderItemData(
    orderItemData: TOrderItemCreateInput,
    options: { needAllFields: boolean }
  ): void {
    const { needAllFields } = options;

    let hasInvalidParams: boolean = false;
    let hasRequiredFieldMissing: boolean = false;

    const withoutFieldToUpdate = Object.keys(orderItemData).length === 0;

    if (needAllFields) {
      const requiredFields = Object.keys(newOrderItemSchema);
      hasRequiredFieldMissing = !requiredFields.every(
        (field) => orderItemData[field as keyof TOrderItemCreateInput]
      );
    }

    hasInvalidParams = withoutFieldToUpdate || hasRequiredFieldMissing;

    if (hasInvalidParams) throw new BadRequest(Errors.INVALID_PARAMS);
  }
}
