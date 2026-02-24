import { TAddressCreateInput, TAddressModel, TAddressUpdateInput } from '@src/shared/domain/models';
import { IAddressService } from '@src/shared/services/interface';
import { TYPES } from '@src/shared/utils/inversify/inversify-types';
import { Request } from 'express';
import { inject } from 'inversify';
import {
  BaseHttpController,
  controller,
  httpDelete,
  httpGet,
  httpPost,
  httpPut,
  interfaces,
  request,
  requestBody,
  requestParam,
} from 'inversify-express-utils';
import httpStatus from 'http-status';
import { StatusCodeResult } from 'inversify-express-utils/lib/cjs/results';
import { auth } from '@src/shared/utils/middlewares';

@controller('/address', auth)
export class AddressController extends BaseHttpController implements interfaces.Controller {
  constructor(
    @inject(TYPES.services.ADDRESS_SERVICE) private readonly addressService: IAddressService
  ) {
    super();
  }

  @httpPost('/')
  private async create(
    @requestBody() addressData: TAddressCreateInput,
    @request() { session }: Request
  ): Promise<Partial<TAddressModel>> {
    const bodyInfos: TAddressCreateInput = {
      street: addressData.street,
      number: addressData.number,
      complement: addressData.complement,
      neighborhood: addressData.neighborhood,
      city: addressData.city,
      state: addressData.state,
      zipCode: addressData.zipCode,
      userId: session.userId,
    };

    return this.addressService.createAddress(session, bodyInfos);
  }

  @httpPut('/:addressId')
  private async update(
    @request() { session }: Request,
    @requestParam('addressId') _addressId: string,
    @requestBody() addressData: TAddressUpdateInput
  ): Promise<StatusCodeResult> {
    const bodyInfos: TAddressUpdateInput = {
      ...(addressData.street && { street: addressData.street }),
      ...(addressData.number && { number: addressData.number }),
      ...(addressData.complement && { complement: addressData.complement }),
      ...(addressData.neighborhood && { neighborhood: addressData.neighborhood }),
      ...(addressData.city && { city: addressData.city }),
      ...(addressData.state && { state: addressData.state }),
      ...(addressData.zipCode && { zipCode: addressData.zipCode }),
      id: _addressId,
    };

    await this.addressService.updateAddress(session, bodyInfos);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpDelete('/:addressId')
  private async deleteAddress(
    @request() { session }: Request,
    @requestParam('addressId') addressId: string
  ): Promise<StatusCodeResult> {
    await this.addressService.removeAddress(session, addressId);
    return this.statusCode(httpStatus.NO_CONTENT);
  }

  @httpGet('/all')
  private async listAll(@request() { session }: Request): Promise<Partial<TAddressModel>[]> {
    return this.addressService.listAll(session);
  }
}
