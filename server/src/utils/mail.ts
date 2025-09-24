import nodemailer from "nodemailer";
import {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USERNAME,
  SMTP_PASSWORD,
  CLIENT_URL,
  COMPANY_NAME,
  SENDEREMAIL,
} from "./env";
import MailGen, { Content } from "mailgen";

interface EmailVerificationTemplate {
  username: string;
  emailVerificationToken: string;
}

interface ResetPasswordTemplate {
  username: string;
  resetPasswordToken: string;
}

interface MailConfig {
  email: string;
  subject: string;
  template: Content;
}

const emailVerificationTemplate = ({
  username,
  emailVerificationToken,
}: EmailVerificationTemplate): Content => {
  return {
    body: {
      name: username,
      intro: `Welcome to ${COMPANY_NAME}! We’re excited to have you on board.`,
      action: {
        instructions:
          "To verify your email address, please click the button below:",
        button: {
          color: "#22BC66",
          text: "Verify your email",
          link: `${CLIENT_URL}/verify?token=${emailVerificationToken}`,
        },
      },
      outro: `If you did not sign up for a ${COMPANY_NAME} account, you can safely ignore this email.`,
    },
  };
};

const resetPasswordTemplate = ({
  username,
  resetPasswordToken,
}: ResetPasswordTemplate): Content => {
  return {
    body: {
      name: username,
      intro:
        "You have requested to reset your password. Click the button below to proceed.",
      action: {
        instructions: "To reset your password, please click the button below:",
        button: {
          color: "#D9534F",
          text: "Reset Your Password",
          link: `${CLIENT_URL}/reset-password?token=${resetPasswordToken}`,
        },
      },
      outro:
        "If you did not request a password reset, no further action is required. Your account is safe.",
    },
  };
};

const sendEmail = async (mailConfig: MailConfig) => {
  const mailGenerator = new MailGen({
    theme: "default",
    product: {
      name: `${COMPANY_NAME}`,
      link: `${CLIENT_URL}`,
      logo: "https://res.cloudinary.com/arshitcc/image/upload/v1752870222/logo_zs99pq.png",
      logoHeight: "40px",
    },
  });

  const emailHTML = mailGenerator.generate(mailConfig.template);
  const emailText = mailGenerator.generatePlaintext(mailConfig.template);

  const mailer = nodemailer.createTransport({
    service: "gmail",
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    auth: {
      user: SMTP_USERNAME,
      pass: SMTP_PASSWORD,
    },
  } as nodemailer.TransportOptions);

  const emailData = {
    from: SENDEREMAIL,
    to: mailConfig.email,
    subject: mailConfig.subject,
    text: emailText,
    html: emailHTML,
  };

  try {
    await mailer.sendMail(emailData);
  } catch (error) {
    /*
      As sending email is not strongly coupled to the business logic it is not worth to raise an error when email sending fails
      So it's better to fail silently rather than breaking the app
    */

    console.error(
      "Email service failed silently. Make sure you have provided your MAILTRAP/SMTP credentials in the .env file",
    );
    console.error("Error: ", error);
  }
};

export { sendEmail, emailVerificationTemplate, resetPasswordTemplate };
