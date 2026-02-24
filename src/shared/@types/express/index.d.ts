import { Session } from '@src/shared/domain/interfaces';

declare global {
  namespace Express {
    interface Request {
      session: Session;
    }
  }
}
