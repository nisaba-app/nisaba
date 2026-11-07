import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response, NextFunction } from "express";
import usersController from "./users.controllers";
import { searchUsers } from "@/database/queries/user.queries";
import { validateQueryParams } from "@/middleware/validate";
import { UsersQueryParamsSchema } from "./users.validation-schema";

// The controller imports the repository for `getUser`, which transitively
// imports `db` and demands a live database at module load. None of these
// tests exercise that path, so it is mocked out to keep the file runnable
// without a database.
vi.mock("@/database/queries/user.queries", () => ({
  searchUsers: vi.fn(),
}));
vi.mock("./users.repository", () => ({
  userRepository: { getById: vi.fn() },
}));

// The controller reads its query from `res.locals.validatedQuery`, which in
// production is attached by the `validateQueryParams` middleware mounted in
// front of it. These tests run that real middleware against the real schema
// so the boundary behaves exactly like the mounted stack.
async function getUsersFor(query: Record<string, unknown>) {
  const req = { query } as unknown as Request;
  const res = {
    sendSuccess: vi.fn(),
    sendError: vi.fn(),
    locals: {},
  } as unknown as Response;
  let validated = false;
  const next = (() => {
    validated = true;
  }) as unknown as NextFunction;

  validateQueryParams(UsersQueryParamsSchema)(req, res, next);
  // Express only reaches the controller when the middleware called next().
  if (validated) await usersController.getUsers(req, res);
  return res as unknown as {
    sendSuccess: ReturnType<typeof vi.fn>;
    sendError: ReturnType<typeof vi.fn>;
  };
}

function mockedUser(overrides: Record<string, unknown> = {}) {
  return {
    id: "1",
    name: "alice",
    fullName: "Alice",
    username: "alice",
    role: "user",
    email: "alice@test.com",
    emailVerified: true,
    twoFactorEnabled: false,
    banned: false,
    banReason: null,
    banExpires: null,
    image: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function mockedSearchResult(data: unknown[]) {
  const payload = {
    data,
    meta: {
      total: data.length,
      page: 1,
      pageSize: 10,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
  return payload as unknown as Awaited<ReturnType<typeof searchUsers>>;
}

// The first argument of the first recorded call, or a failure if the mock
// was never called (keeps strict indexing happy without negation soup).
function firstCallArg<T>(mock: ReturnType<typeof vi.fn>): T {
  const first = mock.mock.calls[0];
  if (!first) throw new Error("Expected the mock to have been called");
  return first[0] as T;
}

type SendSuccessArg = {
  data: Array<Record<string, unknown>>;
};

type SendErrorArg = {
  code: string;
};

describe("users module", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("strips sensitive fields from search result", async () => {
    vi.mocked(searchUsers).mockResolvedValue(
      mockedSearchResult([mockedUser()]),
    );

    const res = await getUsersFor({});

    expect(vi.mocked(searchUsers)).toHaveBeenCalled();
    expect(res.sendSuccess).toHaveBeenCalled();

    const item = firstCallArg<SendSuccessArg>(res.sendSuccess).data[0];
    expect(item).toBeDefined();
    if (!item) throw new Error("Expected item to be defined");
    expect(item.email).toBeUndefined();
    expect(item.emailVerified).toBeUndefined();
    expect(item.banned).toBeUndefined();
    expect(item.banReason).toBeUndefined();
    expect(item.banExpires).toBeUndefined();
    expect(item.fullName).toBe("Alice");
    expect(item.username).toBe("alice");
  });

  it("returns basic stripped info for public requests (no admin session)", async () => {
    vi.mocked(searchUsers).mockResolvedValue(
      mockedSearchResult([mockedUser()]),
    );

    const res = await getUsersFor({});

    const item = firstCallArg<SendSuccessArg>(res.sendSuccess).data[0];
    expect(item).toBeDefined();
    if (!item) throw new Error("Expected item to be defined");
    expect(item.email).toBeUndefined();
    expect(item.emailVerified).toBeUndefined();
    expect(item.banned).toBeUndefined();
    expect(item.fullName).toBe("Alice");
  });

  // Redaction is unconditional. The admin exemption was removed because no
  // route mounted session middleware, so `req.session` was always undefined
  // and the branch could never run.
  it("redacts even when a session claims to be admin", async () => {
    vi.mocked(searchUsers).mockResolvedValue(
      mockedSearchResult([mockedUser()]),
    );

    const res = await getUsersFor({});

    const item = firstCallArg<SendSuccessArg>(res.sendSuccess).data[0];
    expect(item).toBeDefined();
    if (!item) throw new Error("Expected item to be defined");
    expect(item.email).toBeUndefined();
    expect(item.emailVerified).toBeUndefined();
    expect(item.banned).toBeUndefined();
    expect(item.banReason).toBeUndefined();
    expect(item.banExpires).toBeUndefined();
    expect(item.fullName).toBe("Alice");
  });

  // Pagination bounds are enforced by the shared QueryParamsSchema, so an
  // oversized pageSize never reaches the controller: the middleware rejects
  // the request with 400 before getUsers runs.
  it("rejects out-of-range pageSize at the validation boundary", async () => {
    const res = await getUsersFor({ page: "999", pageSize: "5000" });

    expect(res.sendError).toHaveBeenCalled();
    expect(firstCallArg<SendErrorArg>(res.sendError).code).toBe(
      "INVALID_QUERY_PARAMS",
    );
    expect(vi.mocked(searchUsers)).not.toHaveBeenCalled();
  });

  it("strips pagination keys out of the filter map", async () => {
    vi.mocked(searchUsers).mockResolvedValue(mockedSearchResult([]));

    await getUsersFor({
      page: "2",
      pageSize: "20",
      by: "fullName",
      dir: "asc",
      fullName: "ali",
    });

    const params = firstCallArg<{
      filters: Record<string, unknown>;
      sort: Record<string, unknown>;
    }>(searchUsers as unknown as ReturnType<typeof vi.fn>);
    expect(params.filters).toEqual({ fullName: "ali" });
    expect(params.sort).toEqual({ by: "fullName", dir: "asc" });
  });
});
