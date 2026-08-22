export const emailVerificationTemplate = (email: string, url: string) => {
  return {
    to: email,
    subject: "Verify your email address",
    text: `Click the link to verify your email: ${url}`,
  };
};

export const resetPasswordTemplate = (email: string, url: string) => {
  return {
    to: email,
    subject: "Reset your password",
    text: `Click the link to reset your password: ${url}`,
  };
};
