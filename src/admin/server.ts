import 'reflect-metadata';
import '@admin/controllers/index';

import helmet from 'helmet';
import cors from 'cors';
import express from 'express';
import { getEnv } from '@shared/utils/constants';
import { container } from '@shared/utils/inversify/inversify.config';
import { InversifyExpressServer } from 'inversify-express-utils';
import { errorHandler } from '@shared/utils/errors';
import httpStatus from 'http-status';

export class Server {
  static async initServer() {
    const server = new InversifyExpressServer(container);

    server.setConfig((app) => {
      app.use(express.json());
      app.use(helmet());

      const corsOrigin: string = getEnv().corsOriginsAllowed;

      app.use(
        cors({
          origin: corsOrigin,
          methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
          preflightContinue: false,
          optionsSuccessStatus: 204,
          credentials: true,
        })
      );
    });

    server.setErrorConfig((app): void => {
      app.use(errorHandler);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      app.use((req, res, next): void => {
        res.status(httpStatus.NOT_FOUND).json({
          errorMessage: 'Route not found',
        });
      });
    });

    const app = server.build();

    const port = getEnv().customAdminPort;
    app.listen(port, () => {
      console.log(`ADMIN INITIALIZED IN PORT ${port}`);
    });
  }
}
