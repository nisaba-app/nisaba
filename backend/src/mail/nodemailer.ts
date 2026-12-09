import nodemailer from "nodemailer";
import { getEnv, getSecret } from "@ft/shared/secrets";

export const transporter = nodemailer.createTransport({
  host: "smtp.runbox.com",
  port: 465,
  secure: true,
  auth: {
    user: "TO DO!!!", // get runbox address from env
    pass: "TO DO!!!", // get rubox password from secrets
  },
});

// Uncomment to use a Nodemailer test account:

/* const testAccount = await nodemailer.createTestAccount();

export const transporter = nodemailer.createTransport({
  host: testAccount.smtp.host,
  port: testAccount.smtp.port,
  secure: testAccount.smtp.secure,
  auth: {
    user: testAccount.user,
    pass: testAccount.pass,
  },
}); */

export async function sendEmail({
  to,
  subject,
  text,
  html,
}: {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}) {
  try {
    const result = await transporter.sendMail({
      from: `${process.env.PAGE_TITLE} <nisaba@runbox.com>`, // get runbox address from env
      to,
      subject,
      html,
      text,
    });
    const previewUrl = nodemailer.getTestMessageUrl(result);
    console.log(`Message sent to ${to}\nPreview URL at ${previewUrl}`);
  } catch (err) {
    console.error("Error while sending mail:", err);
  }
}
