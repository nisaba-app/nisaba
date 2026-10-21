import { response, type Response } from "express";
import { ERROR_CODES } from "@ft/shared";
import type {
  ApiErrorResponse,
  ApiMetaResponse,
  ApiSuccessResponse,
} from "@ft/shared";

export type SendSuccessParams<T> = {
  data: T;
  meta?: ApiMetaResponse | null;
  status?: number;
};

// Extend Express `response` object with `sendSuccess` method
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

// Extend Express `response` object with `sendError` method
response.sendError = function (
  this: Response<ApiErrorResponse>,
  { code = "INTERNAL_ERROR", details = null }: SendErrorParams = {},
) {
  return this.status(ERROR_CODES[code].status).json({
    success: false,
    error: {
      status: ERROR_CODES[code].status,
      message: ERROR_CODES[code].message,
      code,
      details,
    },
    data: null,
    meta: null,
  });
};
