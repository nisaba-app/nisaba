import { describe, it, expect, vi, beforeEach } from "vitest";
import usersController from "./users.controllers";
import { searchUsers } from "@/database/queries/user.queries";

vi.mock("@/database/queries/user.queries", () => ({
  searchUsers: vi.fn(),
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

  it("returns full info for admin session", async () => {
    const mockData = [
      {
        id: "1",
        name: "alice",
        fullName: "Alice",
        username: "alice",
        role: "user",
        email: "alice@test.com",
        emailVerified: true,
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
    expect(item.email).toBe("alice@test.com");
    expect(item.emailVerified).toBe(true);
    expect(item.banned).toBe(false);
    expect(item.fullName).toBe("Alice");
  });
});
