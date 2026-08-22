import type { auth } from "./lib/auth";
import type { SendErrorParams, SendSuccessParams } from "./utils/responses";

declare module "express-serve-static-core" {
  interface Request {
    session?: typeof auth.$Infer.Session;
  }
  interface Response {
    sendSuccess<T>({ data, meta, status }: SendSuccessParams<T>): this;
    sendError({ code, details }: SendErrorParams): this;
  }
}
