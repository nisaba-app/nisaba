// -----------------------------------------------------------------------------
// Shared Repository Types
//
// Type-only helpers reused across the module repositories. CRUD and lookup
// behaviour is implemented explicitly per-repository
// (see src/modules/*/*.repository.ts); this file provides no runtime code.
//
// Type aliases:
//   - TableSelect<TTable>  → inferred SELECT row type of a table
//   - TableInsert<TTable>  → inferred INSERT row type of a table
//   - TableId<TTable>      → inferred primary key (id column) type of a table
//   - TableUpdate<TTable>  → partial insert type with id omitted (for updates)
// -----------------------------------------------------------------------------
import type { Table, InferSelectModel, InferInsertModel } from "drizzle-orm";
import type { AnyPgColumn, PgTable } from "drizzle-orm/pg-core";

export type TableSelect<TTable extends Table> = InferSelectModel<TTable>;
export type TableInsert<TTable extends Table> = InferInsertModel<TTable>;
export type TableId<TTable extends PgTable & { id: AnyPgColumn }> =
  InferSelectModel<TTable>["id"];
export type TableUpdate<TTable extends Table> = Partial<
  Omit<InferInsertModel<TTable>, "id">
>;