import type { ERROR_CODES } from "../config";

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  error: null;
  meta: ApiMetaResponse | null;
};

export type ApiMetaResponse = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type ApiErrorResponse = {
  success: false;
  data: null;
  error: {
    status: number;
    code: keyof typeof ERROR_CODES;
    message: string;
    details?: unknown;
  };
  meta: null;
};
