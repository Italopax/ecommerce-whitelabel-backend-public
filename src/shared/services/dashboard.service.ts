import { TYPES } from '../utils/inversify/inversify-types';
import { IDashboardService } from './interface/dashboard.interface';
import { inject, injectable } from 'inversify';
import { Session } from '@src/shared/domain/interfaces';
import { DashboardMonthData } from '../domain/models/dashboard.model';
import { IOrderService } from './interface';
import { TOrderModel, TOrderItemModel } from '@src/shared/domain/models';

@injectable()
export class DashboardService implements IDashboardService {
  constructor(@inject(TYPES.services.ORDER_SERVICE) private readonly orderService: IOrderService) {}

  async getDashboardData(session: Session): Promise<DashboardMonthData> {
    const monthOrders: Partial<TOrderModel>[] = await this.orderService.getOrdersFromActualMonth(
      session
    );

    console.log('');
    console.log(JSON.stringify(monthOrders));
    console.log('');

    const orders = monthOrders.length;

    const products = monthOrders.reduce((total: number, order: Partial<TOrderModel>) => {
      const orderItemsQuantity = order.orderItems.reduce(
        (totalItems: number, item: TOrderItemModel) => {
          return totalItems + item.quantity;
        },
        0
      );

      return total + orderItemsQuantity;
    }, 0);

    const revenue = monthOrders.reduce((total: number, order: Partial<TOrderModel>) => {
      const orderTotalAmount = Number(order.totalAmount) || 0;

      return total + orderTotalAmount;
    }, 0);

    const averageTicket = Number((orders > 0 ? revenue / orders : 0).toFixed(2));

    return {
      orders,
      products,
      revenue,
      averageTicket,
    };
  }
}
