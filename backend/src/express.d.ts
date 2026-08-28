import type { auth } from "./lib/auth";
import type { SendErrorParams, SendSuccessParams } from "./utils/responses";

declare module "express-serve-static-core" {
  interface Request {
    session?: typeof auth.$Infer.Session;
    checkOwnership: boolean;
  }
  interface Response {
    sendSuccess({ data, meta, status }: SendSuccessParams): this;
    sendError({ code, details }: SendErrorParams): this;
  }
}
