import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import { getEnv } from './constants';

export enum Errors {
  USER_UNAUTHORIZED = 'Usuário não autorizado',
  USER_ALREADY_CREATED = 'Usuário já existente.',
  USER_NOT_FOUND = 'Usuário não encontrado.',
  USER_OR_PASSWORD_INVALID = 'Usuário ou senha incorretos.',
  USER_CANT_RECOVERY_PASSWORD_ON_THIS_STATUS = 'Usuário não pode realizar a recuperação de senha neste estatus.',
  USER_CANT_VALIDATE_EMAIL_ON_THIS_STATUS = 'Usuário não pode validar seu email estando neste estatus.',
  INVALID_PASSWORD = 'Senha incorreta.',
  INVALID_USER_STATUS = 'Não é possível acessar esta funcionalidade no estatus atual.',
  INCORRECT_CODE = 'Código incorreto.',
  INVALID_EMAIL = 'Email inválido.',
  INVALID_DOCUMENT = 'Documento inválido.',
  EMAIL_SENDING_ERROR = 'Erro ao enviar email.',
  CANT_SEND_VERIFICATION_CODE_ON_THIS_STATUS = 'Não é possível reenviar o código de verificação neste estatus.',
  EMAIL_IN_USE = 'Email já utilizado',
  ITEMS_GROUP_WITH_THIS_NAME_ALREADY_EXIST = 'Nome de grupo de itens já utilizado.',
  ITEMS_GROUP_NOT_FOUND = 'Grupo de itens não encontrado.',
  ITEM_WITH_THIS_NAME_ALREADY_CREATED = 'Item com mesmo nome já criado.',
  ITEM_NOT_FOUND = 'Item não encontrado',
  PRODUCT_ALREADY_CREATED = 'Produto já existente.',
  PRODUCT_NOT_FOUND = 'Produto não encontrado.',
  INSUFFICIENT_PRODUCT_QUANTITY = 'Quantidade insuficiente do produto em estoque.',
  CART_ITEM_NOT_FOUND = 'Item do carrinho não encontrado.',
  CART_ALREADY_CREATED = 'Carrinho já criado para este usuário.',
  CART_NOT_FOUND = 'Carrinho não encontrado.',
  CART_IS_EMPTY = 'O carrinho está vazio.',
  ADDRESS_ALREADY_EXISTS = 'Endereço já existente.',
  ADDRESS_NOT_FOUND = 'Endereço não encontrado.',
  ORDER_ITEM_ALREADY_EXISTS = 'Item do pedido já existente.',
  ORDER_ITEMS_NOT_FOUND = 'Itens do pedido não encontrados.',
  ORDER_ALREADY_CREATED = 'Pedido já existente.',
  ORDER_NOT_FOUND = 'Pedido não encontrado.',
  ORDERS_NOT_FOUND = 'Pedidos não encontrados.',
  STORE_CONFIG_NOT_FOUND = 'Configurações não encontradas.',
  DATA_SENT_IS_SAME_AS_ACTUAL_DATA = 'Dados enviados são os mesmos que já estão salvos.',
  INVALID_DATA_FORMAT = 'Formato incorreto das informações.',
  INVALID_PARAMS = 'Parâmetros inválidos.',
  INTERNAL_SERVER_ERROR = 'Ocorreu um erro desconhecido.',

  SUPABASE_INTEGRATION_DATA_MISSING = 'Dados de integração com Supabase não encontrados',
}

enum ErrorsName {
  BAD_REQUEST = 'BadRequest',
  UNAUTHORIZED = 'Unauthorized',
  FORBIDDEN = 'Forbidden',
  INTERNAL_SERVER_ERROR = 'InternalServerError',
}

export class BadRequest extends Error {
  public statusCode: number;

  constructor(message: string) {
    super(message);
    this.name = ErrorsName.BAD_REQUEST;
    this.statusCode = httpStatus.BAD_REQUEST;
  }
}

export class Unauthorized extends Error {
  public statusCode: number;

  constructor(message: string) {
    super(message);
    this.name = ErrorsName.UNAUTHORIZED;
    this.statusCode = httpStatus.UNAUTHORIZED;
  }
}

export class Forbidden extends Error {
  public statusCode: number;

  constructor(message: string) {
    super(message);
    this.name = ErrorsName.FORBIDDEN;
    this.statusCode = httpStatus.FORBIDDEN;
  }
}

export class InternalServerError extends Error {
  public statusCode: number;

  constructor(message: string) {
    super(message);
    this.name = ErrorsName.INTERNAL_SERVER_ERROR;
    this.statusCode = httpStatus.INTERNAL_SERVER_ERROR;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(error: any, req: Request, res: Response, next: NextFunction): void {
  switch (true) {
    case error instanceof BadRequest:
    case error instanceof Unauthorized:
    case error instanceof Forbidden:
      res.status(error.statusCode).send({
        errorMessage: error.message,
        status: error.statusCode,
        type: error.name,
      });
      break;

    default:
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send({
        errorMessage: Errors.INTERNAL_SERVER_ERROR,
        status: httpStatus.INTERNAL_SERVER_ERROR,
        type: ErrorsName.INTERNAL_SERVER_ERROR,
        ...(getEnv().debug && {
          stack: error.stack,
          error,
        }),
      });
  }
}
