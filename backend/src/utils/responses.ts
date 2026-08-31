import { response } from "express";
import type { Response } from "express";
//import app from "../modules/app";
import { ERROR_CODES } from "../config/error-codes";

type ApiSuccessResponse = {
  success: true;
  data: unknown;
  error: null;
  meta: ApiMetaResponse | null;
};

type ApiMetaResponse = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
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

export type SendSuccessParams = {
  data: unknown;
  meta?: ApiMetaResponse | null;
  status?: number;
};

response.sendSuccess = function (
  this: Response<ApiSuccessResponse>,
  { data, meta = null, status = 200 }: SendSuccessParams,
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
