import { response } from "express";
import type { Response } from "express";
//import app from "../modules/app";
import { ERROR_CODES } from "../config/error-codes";

type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  error: null;
  meta: ApiMetaResponse | null;
};

type ApiMetaResponse = {
  total: number;
  limit: number;
  hasMore: boolean;
  // etc
};

type ApiErrorResponse = {
  success: false;
  data: null;
  error: {
    code: keyof typeof ERROR_CODES;
    message: string;
    details?: unknown;
  };
  meta: null;
};

export type SendSuccessParams<T> = {
  data: T;
  meta: ApiMetaResponse | null;
  status?: number;
};

response.sendSuccess = function <T>(
  this: Response<ApiSuccessResponse<T>>,
  { data, meta = null, status = 200 }: SendSuccessParams<T>,
) {
  return this.status(status).json({ success: true, data, meta, error: null });
};

export type SendErrorParams = {
  code?: keyof typeof ERROR_CODES;
  details?: unknown;
};

response.sendError = function (
  this: Response<ApiErrorResponse>,
  { code = "INTERNAL_ERROR", details = null }: SendErrorParams,
) {
  return this.status(ERROR_CODES[code].status).json({
    success: false,
    error: { message: ERROR_CODES[code].message, code, details },
    data: null,
    meta: null,
  });
};
