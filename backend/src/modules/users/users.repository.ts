// -----------------------------------------------------------------------------
// User Repository
//
// Thin wrapper around better-auth's internalAdapter for user CRUD.
// Delegates all operations to the auth context so user management stays
// consistent with the auth layer (password hashing, hooks, timestamps).
//
// Core CRUD:
//   - getById(id)              → find user by id, return row or null
//   - create(user)             → create new user, return row
//   - update(id, values)       → update user by id, return row
//   - delete(id)               → delete user by id, return void
//
// Entity-specific methods:
//   - getByEmail(email)        → find user by email, return { user, accounts } or null
//
// Use cases (server-side, bypassing the normal auth flow):
//   - Admin panels creating users on behalf of others
//   - Seed scripts / bulk user imports
//   - Invitation flows that create an account before the user sets a password
//   - Any system-level operation that needs to read or modify user records
//
// Limitations:
//   - create() does NOT hash passwords. Callers must hash before passing data,
//     or better-auth handles hashing when creating via the HTTP endpoints.
//   - create() does NOT create a session or set cookies. The caller is
//     responsible for issuing tokens if needed.
//   - create() does NOT fire sign-up hooks or email-verification flows.
//     Use better-auth's HTTP endpoints (authClient.signUp.email) for that.
//   - delete() removes the user row but does NOT cascade-delete sessions,
//     accounts, or verifications. Use better-auth's deleteUser endpoint
//     (POST /api/auth/delete-user) for a full teardown.
//   - No session management. Sessions are managed entirely by better-auth
//     through its HTTP endpoints and the authorization middleware.
//   - No account (OAuth) management. Accounts are linked/unlinked by
//     better-auth during OAuth callback flows.
// -----------------------------------------------------------------------------
import { auth } from "../../lib/auth";

type User = typeof auth.$Infer.Session.user;
type NewUser = Omit<User, "id" | "createdAt" | "updatedAt">;
type UserByEmail = { user: User; accounts: any[] } | null;

const adapter = auth.$context.then((ctx) => ctx.internalAdapter);

export const usersRepository = {
  async getById(id: string): Promise<User | null> {
    const db = await adapter;
    return db.findUserById(id) as Promise<User | null>;
  },

  async create(user: NewUser): Promise<User> {
    const db = await adapter;
    return db.createUser(user) as Promise<User>;
  },

  async update(id: string, values: Partial<NewUser>): Promise<User> {
    const db = await adapter;
    return db.updateUser(id, values) as Promise<User>;
  },

  async delete(id: string): Promise<void> {
    const db = await adapter;
    return db.deleteUser(id);
  },

  async getByEmail(email: string): Promise<UserByEmail> {
    const db = await adapter;
    return db.findUserByEmail(email) as Promise<UserByEmail>;
  },
};
