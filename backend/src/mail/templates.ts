export const emailVerificationTemplate = (
  email: string,
  url: string,
  name: string,
) => {
  return {
    to: email,
    subject: "Verify your email address",
    html: `<body style=\"background-color: #fbf9f4;\">
        <h1 style=\"text-align: center; color: #c83e2b;\">${process.env.PAGE_TITLE}</h1>\n
        <h2 style=\"text-align: center;\">Welcome aboard, ${name}!</h2>\n
        <p style=\"text-align: center;\">Click <a href=\"${url}\">here</a> to verify your email address.</p>
      </body>`,
  };
};

export const resetPasswordTemplate = (email: string, url: string) => {
  return {
    to: email,
    subject: "Reset your password",
    html: `<body style=\"background-color: #fbf9f4;\">
        <h1 style=\"text-align: center; color: #c83e2b;\">${process.env.PAGE_TITLE}</h1>\n
        <p style=\"text-align: center;\">Click <a href=\"${url}\">here</a> to reset your password.</p>
      </body>`,
  };
};

export const deleteAccountTemplate = (
  email: string,
  url: string,
  name: string,
) => {
  return {
    to: email,
    subject: "Delete account verification",
    html: `<body style=\"background-color: #fbf9f4;\">
        <h1 style=\"text-align: center; color: #c83e2b;\">${process.env.PAGE_TITLE}</h1>\n
        <h2 style=\"text-align: center;\">Are you sure ${name}?</h2>\n
        <p style=\"text-align: center;\">Click <a href=\"${url}\">here</a> to delete your account. This action is irreversible!</p>
      </body>`,
  };
};
