import nodemailer from "nodemailer";
import { getEnv, getSecret } from "@ft/shared/secrets";

export const transporter = nodemailer.createTransport({
  host: "smtp.tutanota.com",
  port: 465,
  secure: true,
  auth: {
    user: getEnv("EMAIL_ADDRESS"),
    pass: getSecret("EMAIL_PASSWORD"),
  },
});

// Ethereal test transporter
const testAccount = await nodemailer.createTestAccount();

export const etherealTransporter = nodemailer.createTransport({
  host: testAccount.smtp.host,
  port: testAccount.smtp.port,
  secure: testAccount.smtp.secure,
  auth: {
    user: testAccount.user,
    pass: testAccount.pass,
  },
});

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
    await transporter.sendMail({
      from: `${process.env.PAGE_TITLE} <${getEnv("EMAIL_ADDRESS")}>`,
      to,
      subject,
      html,
      text,
    });
    console.log(`Message sent to ${to}`);
  } catch (err) {
    console.error("Error while sending mail:", err);
    console.error("Sending Ethereal test email");
    try {
      const result = await etherealTransporter.sendMail({
        from: `${process.env.PAGE_TITLE} <${getEnv("EMAIL_ADDRESS")}>`,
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
}
