export class Constants {
  public debug: boolean;
  public corsOriginsAllowed: string;
  public customAppPort: string;
  public customAdminPort: string;

  public supabase: {
    baseUrl: string;
    secretKey: string;
  };

  public database: {
    host: string;
    port: number;
    username: string;
    database: string;
    password: string;
  };

  public jwt: {
    secretKey: string;
    accessTokenExpiration: number;
    refreshTokenExpiration: number;
  };

  public email: {
    user: string;
    password: string;
    host: string;
    port: number;
    secure: boolean;
  };

  constructor(props: Record<string, string>) {
    this.debug = props.DEBUG === 'true';

    this.corsOriginsAllowed = props.CORS_ORIGINS_ALLOWED;

    this.customAppPort = props.CUSTOM_APP_PORT ?? '3020';
    this.customAdminPort = props.CUSTOM_ADMIN_PORT ?? '3021';

    this.supabase = {
      baseUrl: props.SUPABASE_BASEURL,
      secretKey: props.SUPABASE_SECRET_KEY,
    };

    this.database = {
      host: props.DATABASE_HOST,
      port: Number(props.DATABASE_PORT),
      username: props.DATABASE_USERNAME,
      database: props.DATABASE_NAME,
      password: props.DATABASE_PASSWORD,
    };

    this.jwt = {
      secretKey: props.JWT_SECRET,
      accessTokenExpiration: Number(props.ACCESS_TOKEN_EXPIRATION),
      refreshTokenExpiration: Number(props.REFRESH_TOKEN_EXPIRATION),
    };

    this.email = {
      user: props.EMAIL_SENDER,
      password: props.EMAIL_SENDER_PASSWORD,
      host: props.EMAIL_SENDER_HOST,
      port: Number(props.EMAIL_SENDER_PORT),
      secure: Boolean(props.EMAIL_SENDER_SECURE),
    };
  }
}

let ConstantsEnv: Constants;

export const initializeEnvs = (envs: Record<string, string>): void => {
  ConstantsEnv = new Constants(envs);
};

export const getEnv = (): Constants => ConstantsEnv;
