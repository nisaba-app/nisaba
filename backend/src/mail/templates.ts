export const emailVerificationTemplate = (email: string, url: string) => {
  return {
    to: email,
    subject: "Verify your email address",
    //text: `Click the link to verify your email: ${url}`,
    html: `<h1 style=\"text-align: center;\">${process.env.PAGE_TITLE}</h1>\n<p style=\"text-align: center;\">Click <a href=\"${url}\">here</a> to verify your email address.</p>`,
  };
};

export const resetPasswordTemplate = (email: string, url: string) => {
  return {
    to: email,
    subject: "Reset your password",
    //text: `Click the link to reset your password: ${url}`,
    html: `<h1 style=\"text-align: center;\">${process.env.PAGE_TITLE}</h1>\n<p style=\"text-align: center;\">Click <a href=\"${url}\">here</a> to reset your password.</p>`,
  };
};
