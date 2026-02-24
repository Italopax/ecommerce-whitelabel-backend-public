import 'reflect-metadata';
import { Container } from 'inversify';
import { TYPES } from './inversify-types';

import {
  UserRepository,
  AdminRepository,
  ProductRepository,
  CartRepository,
  CartItemRepository,
  AddressRepository,
  OrderRepository,
  OrderItemRepository,
} from '@src/shared/database/repositories';

import { DataSource } from 'typeorm';
import { EmailAdaptor, EncryptionAdapter, JwtAdapter } from '@src/shared/adapters';
import {
  IAddressService,
  IAdminService,
  IAuthService,
  ICartItemService,
  ICartService,
  IDashboardService,
  IOrderItemService,
  IOrderService,
  IProductService,
  IStoreConfigService,
  IUserService,
} from '@src/shared/services/interface';
import {
  AuthService,
  AdminService,
  ProductService,
  UserService,
  CartItemService,
  CartService,
  AddressService,
  DashboardService,
} from '@src/shared/services';
import {
  IAddressRepository,
  IAdminRepository,
  ICartItemRepository,
  ICartRepository,
  IOrderItemRepository,
  IOrderRepository,
  IProductRepository,
  IStoreConfigRepository,
  IUserRepository,
} from '@src/shared/database/repositories/interfaces';
import { OrderService } from '@src/shared/services/order.service';
import { OrderItemService } from '@src/shared/services/orderItem.service';
import { Storage } from '../mechanisms/storage';
import { IStorage } from '../mechanisms/interface/storage.interface';
import { StoreConfigRepository } from '@src/shared/database/repositories/storeConfig.repository';
import { StoreConfigService } from '@src/shared/services/storeConfig.service';

const container = new Container();

container
  .bind<IUserRepository>(TYPES.repositories.USER_REPOSITORY)
  .to(UserRepository)
  .inSingletonScope();
container.bind<IUserService>(TYPES.services.USER_SERVICE).to(UserService).inSingletonScope();

container
  .bind<IAdminRepository>(TYPES.repositories.ADMIN_REPOSITORY)
  .to(AdminRepository)
  .inSingletonScope();
container.bind<IAdminService>(TYPES.services.ADMIN_SERVICE).to(AdminService).inSingletonScope();

container
  .bind<IProductRepository>(TYPES.repositories.PRODUCT_REPOSITORY)
  .to(ProductRepository)
  .inSingletonScope();
container
  .bind<IProductService>(TYPES.services.PRODUCT_SERVICE)
  .to(ProductService)
  .inSingletonScope();

container
  .bind<ICartItemRepository>(TYPES.repositories.CART_ITEM_REPOSITORY)
  .to(CartItemRepository)
  .inSingletonScope();
container
  .bind<ICartItemService>(TYPES.services.CART_ITEM_SERVICE)
  .to(CartItemService)
  .inSingletonScope();

container
  .bind<ICartRepository>(TYPES.repositories.CART_REPOSITORY)
  .to(CartRepository)
  .inSingletonScope();
container.bind<ICartService>(TYPES.services.CART_SERVICE).to(CartService).inSingletonScope();

container
  .bind<IAddressRepository>(TYPES.repositories.ADDRESS_REPOSITORY)
  .to(AddressRepository)
  .inSingletonScope();
container
  .bind<IAddressService>(TYPES.services.ADDRESS_SERVICE)
  .to(AddressService)
  .inSingletonScope();

container
  .bind<IOrderRepository>(TYPES.repositories.ORDER_REPOSITORY)
  .to(OrderRepository)
  .inSingletonScope();
container.bind<IOrderService>(TYPES.services.ORDER_SERVICE).to(OrderService).inSingletonScope();

container
  .bind<IOrderItemRepository>(TYPES.repositories.ORDER_ITEM_REPOSITORY)
  .to(OrderItemRepository)
  .inSingletonScope();
container
  .bind<IOrderItemService>(TYPES.services.ORDER_ITEM_SERVICE)
  .to(OrderItemService)
  .inSingletonScope();

container.bind<IAuthService>(TYPES.services.AUTH_SERVICE).to(AuthService).inSingletonScope();

container
  .bind<IStoreConfigService>(TYPES.services.STORE_CONFIG_SERVICE)
  .to(StoreConfigService)
  .inSingletonScope();
container
  .bind<IStoreConfigRepository>(TYPES.repositories.STORE_CONFIG_REPOSITORY)
  .to(StoreConfigRepository)
  .inSingletonScope();

container
  .bind<IDashboardService>(TYPES.services.DASHBOARD_SERVICE)
  .to(DashboardService)
  .inSingletonScope();

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { DatabaseProvider } = require('../../database/config/index');
container.bind<DataSource>(TYPES.DATABASE_SOURCE).toConstantValue(DatabaseProvider.getDataSource());

container
  .bind<EncryptionAdapter>(TYPES.adapters.ENCRYPTION_ADAPTER)
  .to(EncryptionAdapter)
  .inSingletonScope();
container.bind<JwtAdapter>(TYPES.adapters.JWT_ADAPTER).to(JwtAdapter).inSingletonScope();
container.bind<EmailAdaptor>(TYPES.adapters.EMAIL_ADAPTER).to(EmailAdaptor).inSingletonScope();

container.bind<IStorage>(TYPES.mechanisms.STORAGE_MECHANISMS).to(Storage).inSingletonScope();

export { container };
