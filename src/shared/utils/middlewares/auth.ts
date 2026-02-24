import { Request, Response, NextFunction } from 'express';
import { Errors, Unauthorized } from '@src/shared/utils/errors';
import { container } from '@src/shared/utils/inversify/inversify.config';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { IUserRepository, IAdminRepository } from '@src/shared/database/repositories/interfaces';
import { JwtAdapter } from '@src/shared/adapters';

export const auth = async (request: Request, response: Response, next: NextFunction) => {
  try {
    const { authorization } = request.headers;
    const accessToken = authorization?.split(' ')[1];

    if (!accessToken) throw new Unauthorized(Errors.USER_UNAUTHORIZED);

    const userRepository: IUserRepository = container.get(TYPES.repositories.USER_REPOSITORY);
    const adminRepository: IAdminRepository = container.get(TYPES.repositories.ADMIN_REPOSITORY);
    const jwtAdapter: JwtAdapter = container.get(TYPES.adapters.JWT_ADAPTER);

    const { userId, adminId }: Record<string, string> = jwtAdapter.verify(accessToken);

    if (!userId && !adminId) throw new Unauthorized(Errors.USER_UNAUTHORIZED);

    if (userId) {
      const user = await userRepository.selectOneOrFail({ id: userId }, { id: true });

      request.session = {
        userId: user.id,
      };
    }

    if (adminId) {
      const admin = await adminRepository.selectOneOrFail({ id: adminId }, { id: true });

      request.session = {
        adminId: admin.id,
      };
    }

    next();
  } catch (error) {
    return next(new Unauthorized(Errors.USER_UNAUTHORIZED));
  }
};
