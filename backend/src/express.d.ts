import type { auth } from "./lib/auth";
import type { SendErrorParams, SendSuccessParams } from "./utils/responses";

declare module "express-serve-static-core" {
  interface Request {
    session?: typeof auth.$Infer.Session;
  }
  interface Response {
    sendSuccess<T>(params: SendSuccessParams<T>): this;
    sendError(params: SendErrorParams): this;
  }
}
