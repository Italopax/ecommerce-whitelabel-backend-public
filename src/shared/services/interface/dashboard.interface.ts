import { Session } from '@src/shared/domain/interfaces';
import { DashboardMonthData } from '@src/shared/domain/models/dashboard.model';

export interface IDashboardService {
  getDashboardData(session: Session): Promise<DashboardMonthData>;
}
