import type { ERROR_CODES } from "@/config";

type ApiSuccessResponse<T> = {
  success: true;
  data: unknown | T;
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

export { type ApiSuccessResponse, type ApiMetaResponse, type ApiErrorResponse };
