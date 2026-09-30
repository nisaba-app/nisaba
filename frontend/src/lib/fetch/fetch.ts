let BASE_URL = "http://localhost:3001";
if (typeof window == "undefined")
  BASE_URL = process.env.BACKEND_URL || "http://backend:3001";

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
    //code: keyof typeof ERROR_CODES;
    code: string;
    message: string;
    details?: unknown;
  };
  meta: null;
};

export async function apiFetch<T = unknown>(
  endpoint: string,
  {
    query,
    options,
  }: {
    query?: URLSearchParams;
    options?: RequestInit;
  } = {},
): Promise<ApiSuccessResponse<T> | ApiErrorResponse> {
  try {
    const search = query ? "?" + new URLSearchParams(query).toString() : "";
    const response = await fetch(BASE_URL + "/api/" + endpoint + search, {
      ...options,
    });
    const data: ApiSuccessResponse<T> | ApiErrorResponse =
      await response.json();
    return data;
  } catch (error) {
    return {
      success: false,
      error: { code: "UNEXPECTED_ERROR", message: "Unexpected error" },
      data: null,
      meta: null,
    };
  }
}

export async function apiPostFetch<TResponse = void, TBody = unknown>(
  endpoint: string,
  body: TBody,
) {
  return await apiFetch<TResponse>(endpoint, {
    options: {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
    },
  });
}
