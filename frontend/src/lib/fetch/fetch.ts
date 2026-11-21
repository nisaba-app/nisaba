import { ApiErrorResponse, ApiSuccessResponse } from "@ft/shared";
import { getEnv } from "@ft/shared/secrets";

// Server rendering and build-time evaluation run inside the Docker network, so
// they use the container URL from the environment. The browser uses relative
// same-origin URLs; no public URL is inlined into the client bundle.
const BASE_URL =
  typeof window === "undefined" ? getEnv("BACKEND_CONTAINER_URL") : "";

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
