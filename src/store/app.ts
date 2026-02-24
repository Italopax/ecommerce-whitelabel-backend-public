import 'dotenv/config';
import { initializeEnvs } from '@src/shared/utils/constants';
import { DataSource } from 'typeorm';

(async () => {
  console.log('INITIALIZING ENVS');
  initializeEnvs(process.env);
  console.log('INITIALIZED ENVS');

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { DatabaseProvider } = require('../shared/database/config/index');
  const AppDataSource: DataSource = DatabaseProvider.getDataSource();
  await AppDataSource.initialize();

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { Server } = require('./server');
  Server.initServer();
})().catch((error: Error) => {
  console.error(error);
});
