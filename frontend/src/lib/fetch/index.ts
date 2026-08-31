const BASE_URL = process.env.BACKEND_URL || "http://backend:3001";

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
  query?: URLSearchParams,
): Promise<ApiSuccessResponse<T> | ApiErrorResponse> {
  try {
    const search = new URLSearchParams(query);
    const response = await fetch(
      BASE_URL + "/api/" + endpoint + "?" + search.toString(),
    );
    const body: ApiSuccessResponse<T> | ApiErrorResponse =
      await response.json();
    return body;
  } catch (error) {
    return {
      success: false,
      error: { code: "UNEXPECTED_ERROR", message: "Unexpected error" },
      data: null,
      meta: null,
    };
  }
}

export async function fetchBooks(query?: URLSearchParams) {
  return await apiFetch<Book[]>("books", query);
}
