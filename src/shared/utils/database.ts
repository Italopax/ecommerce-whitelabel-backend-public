import { FindOperator, MoreThan } from 'typeorm';

export class DatabaseUtilsHelper {
  public static moreThanData(date: Date): FindOperator<Date> {
    return MoreThan(date);
  }
}
