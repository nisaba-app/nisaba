import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_ADDRESS,
    pass: process.env.GMAIL_APP_PASSWORD,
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
    const result = await transporter.sendMail({
      from: `"Transcendence Book Application" <${process.env.GMAIL_ADDRESS}>`,
      to,
      subject,
      html,
      text,
    });
    console.log("Message sent to:", to);
  } catch (err) {
    console.error("Error while sending mail:", err);
  }
}
