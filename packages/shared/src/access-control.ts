// Relative import, not the `@/config` alias: this package is compiled by each
// consumer (Next's SWC, tsx, Vite), and all of them resolve path aliases against
// the CONSUMER's tsconfig. An alias here would silently point at the consumer's
// own `src/config`.
import { PERMISSIONS } from "./config/index.ts";
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";

const statement = {
  ...defaultStatements,
  ...PERMISSIONS.admin,
} as const;

export const ac = createAccessControl(statement);

export const user = ac.newRole({
  ...PERMISSIONS.user,
  //...userAc.statements
  // Probably not necessary, but I'm not sure. See https://better-auth.com/docs/plugins/admin#create-roles
});

export const admin = ac.newRole({
  ...PERMISSIONS.admin,
  ...adminAc.statements,
});
