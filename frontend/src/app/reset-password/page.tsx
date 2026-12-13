import ResetPasswordForm from "@/components/Auth/form-reset-password";
import { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ForgotPasswordForm from "@/components/Auth/form-forgot-password";

export const metadata: Metadata = {
  title: "Reset your password",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const token = (await searchParams).token;

  if (!token || Array.isArray(token)) {
    return (
      <>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:rounded-sm focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
        >
          Skip to content
        </a>
        <main
          id="content"
          tabIndex={-1}
          className="mt-4 sm:mt-20 flex items-center justify-center px-4 focus:outline-none"
        >
          <Card className="w-full sm:max-w-md">
            <CardHeader>
              <CardTitle>
                <h1 className="text-xl text-center">
                  This password reset link is invalid or has expired
                </h1>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="text-sm text-muted-foreground text-center">
                Request a new reset link by entering your email address below.
              </p>
              <ForgotPasswordForm />
            </CardContent>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:rounded-sm focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
      >
        Skip to content
      </a>
      <main
        id="content"
        tabIndex={-1}
        className="mt-4 sm:mt-20 flex items-center justify-center px-4 focus:outline-none"
      >
        <ResetPasswordForm token={token} />
      </main>
    </>
  );
}
