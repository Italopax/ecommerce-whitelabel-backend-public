import { EmailData } from '@src/shared/domain/interfaces';
import { getEnv } from '@src/shared/utils/constants';
import { BadRequest, Errors } from '@src/shared/utils/errors';
import nodemailer from 'nodemailer';

export class EmailAdaptor {
  private ConstantEnvs = getEnv();

  public async sendEmail({ destinyEmail, title, text }: EmailData): Promise<void> {
    const email = this.ConstantEnvs.email.user;
    const emailPassword = this.ConstantEnvs.email.password;
    const host = this.ConstantEnvs.email.host;
    const port = this.ConstantEnvs.email.port;
    const secure = this.ConstantEnvs.email.secure;

    if (!email || !emailPassword) throw new BadRequest(Errors.EMAIL_SENDING_ERROR);

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user: email,
        pass: emailPassword,
      },
    });

    const emailInfos = {
      from: email,
      to: destinyEmail,
      subject: title,
      text: text,
    };

    transporter.sendMail(emailInfos, (error, info) => {
      if (error) {
        console.error({
          message: 'ERROR TO SEND EMAIL:',
          emailInfos,
          error,
        });

        throw new BadRequest(Errors.EMAIL_SENDING_ERROR);
      } else {
        console.log('EMAIL SENT:', info.response);
      }
    });
  }
}
