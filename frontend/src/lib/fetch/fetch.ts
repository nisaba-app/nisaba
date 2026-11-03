import { ApiErrorResponse, ApiSuccessResponse } from "@ft/shared";

let BASE_URL = "http://localhost:3001";
if (typeof window == "undefined")
  BASE_URL = process.env.BACKEND_URL || "http://backend:3001";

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
      error: {
        status: 0,
        code: "UNEXPECTED_ERROR",
        message: "Unexpected error",
      },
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

export async function apiPatchFetch<TResponse = void, TBody = unknown>(
  endpoint: string,
  body: TBody,
) {
  return await apiFetch<TResponse>(endpoint, {
    options: {
      method: "PATCH",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
    },
  });
}
