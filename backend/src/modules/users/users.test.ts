import { describe, it, expect, vi, beforeEach } from "vitest";
import usersController from "./users.controllers";
import { searchUsers } from "@/database/queries/user.queries";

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

describe("users module", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("strips sensitive fields from search result", async () => {
    const mockData = [
      {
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
      },
    ];

    vi.mocked(searchUsers).mockResolvedValue({
      data: mockData,
      meta: {
        total: 1,
        page: 1,
        pageSize: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });

    const req = {
      query: {},
    } as unknown as import("express").Request;

    const res = {
      sendSuccess: vi.fn(),
    } as unknown as import("express").Response;

    await usersController.getUsers(req, res);

    expect(vi.mocked(searchUsers)).toHaveBeenCalled();
    expect(res.sendSuccess).toHaveBeenCalled();

    const mockCall = vi.mocked(res.sendSuccess).mock.calls[0];
    expect(mockCall).toBeDefined();
    if (!mockCall) throw new Error("Expected mock call to exist");
    const callArg = mockCall[0] as {
      data: Array<Record<string, unknown>>;
    };

    const item = callArg.data[0];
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
    const mockData = [
      {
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
      },
    ];

    vi.mocked(searchUsers).mockResolvedValue({
      data: mockData,
      meta: {
        total: 1,
        page: 1,
        pageSize: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });

    const req = {
      query: {},
      session: undefined,
    } as unknown as import("express").Request;

    const res = {
      sendSuccess: vi.fn(),
    } as unknown as import("express").Response;

    await usersController.getUsers(req, res);

    expect(res.sendSuccess).toHaveBeenCalled();
    const mockCall = vi.mocked(res.sendSuccess).mock.calls[0];
    expect(mockCall).toBeDefined();
    if (!mockCall) throw new Error("Expected mock call to exist");
    const callArg = mockCall[0] as {
      data: Array<Record<string, unknown>>;
    };
    const item = callArg.data[0];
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
    const mockData = [
      {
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
      },
    ];

    vi.mocked(searchUsers).mockResolvedValue({
      data: mockData,
      meta: {
        total: 1,
        page: 1,
        pageSize: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });

    const req = {
      query: {},
      session: {
        user: { role: "admin" },
      },
    } as unknown as import("express").Request;

    const res = {
      sendSuccess: vi.fn(),
    } as unknown as import("express").Response;

    await usersController.getUsers(req, res);

    const mockCall = vi.mocked(res.sendSuccess).mock.calls[0];
    expect(mockCall).toBeDefined();
    if (!mockCall) throw new Error("Expected mock call to exist");
    const callArg = mockCall[0] as {
      data: Array<Record<string, unknown>>;
    };
    const item = callArg.data[0];
    expect(item).toBeDefined();
    if (!item) throw new Error("Expected item to be defined");
    expect(item.email).toBeUndefined();
    expect(item.emailVerified).toBeUndefined();
    expect(item.banned).toBeUndefined();
    expect(item.banReason).toBeUndefined();
    expect(item.banExpires).toBeUndefined();
    expect(item.fullName).toBe("Alice");
  });

  it("clamps pagination independently of the request session", async () => {
    vi.mocked(searchUsers).mockResolvedValue({
      data: [],
      meta: {
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });

    const req = {
      query: { page: "999", pageSize: "5000" },
    } as unknown as import("express").Request;
    const res = {
      sendSuccess: vi.fn(),
    } as unknown as import("express").Response;

    await usersController.getUsers(req, res);

    expect(vi.mocked(searchUsers)).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: { page: 999, pageSize: 50 },
      }),
    );
  });

  it("strips pagination keys out of the filter map", async () => {
    vi.mocked(searchUsers).mockResolvedValue({
      data: [],
      meta: {
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });

    const req = {
      query: {
        page: "2",
        pageSize: "20",
        by: "fullName",
        dir: "asc",
        fullName: "ali",
      },
    } as unknown as import("express").Request;
    const res = {
      sendSuccess: vi.fn(),
    } as unknown as import("express").Response;

    await usersController.getUsers(req, res);

    const call = vi.mocked(searchUsers).mock.calls[0];
    expect(call).toBeDefined();
    if (!call) throw new Error("Expected call to exist");
    const params = call[0] as {
      filters: Record<string, unknown>;
      sort: Record<string, unknown>;
    };
    expect(params.filters).toEqual({ fullName: "ali" });
    expect(params.sort).toEqual({ by: "fullName", dir: "asc" });
  });
});
