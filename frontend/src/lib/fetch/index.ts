let BASE_URL = "http://localhost:3001";
if (typeof window == "undefined")
  BASE_URL = process.env.BACKEND_URL || "http://backend:3001";

type Book = {
  id: number;
  createdAt: Date;
  updatedAt?: Date;
  pgId?: number;
  title: string;
  alternativeTitles?: string[];
  description?: string;
  langCode: string;
  domainId?: number;
  issuedDate?: string;
  viewCount: number;
  downloadCount: number;
  pgDownloadCount: number;
  smCoverImageUrl?: string;
  mdCoverImageUrl?: string;
  lgCoverImageUrl?: string;
  licenseStatement: string;
};

type ApiSuccessResponse<T> = {
  success: true;
  data: T;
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
    //code: keyof typeof ERROR_CODES;
    code: string;
    message: string;
    details?: unknown;
  };
  meta: null;
};

export async function apiFetch<T>(
  endpoint: string,
  {
    query,
    options,
  }: {
    query?: URLSearchParams;
    options?: RequestInit;
  },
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

/* 
  const response = await fetch("https://example.org/post", {
    method: "POST",
    body: JSON.stringify({ username: "example" }),
    headers: {
      "Content-Type": "application/json",
    },
  });

*/

export async function fetchBooks(query?: URLSearchParams) {
  return await apiFetch<Book[]>("books", { query });
}

export async function createDiscussion(body: Record<string, string>) {
  return await apiFetch("books/1/discussions", {
    options: {
      method: "POST",
      body: JSON.stringify({
        title: body.title,
        comment: { content: body.comment },
      }),
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
    },
  });
}
