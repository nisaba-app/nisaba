import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "../db";
import { inArray, type SQL } from "drizzle-orm";
import { type SearchableField, type SortParams } from "./search-engine";

export interface DirectHydrationField {
  columns: string[];
  as?: string;
}

export interface NestedHydrationField {
  path: string[];
  columns: string[];
  as?: string;
}

export type HydrationField = DirectHydrationField | NestedHydrationField;

export interface SimpleRelationHydration {
  path: string[];
  columns: string[];
  as?: string;
}

export interface CompositeRelationHydration {
  path: string[];
  as: string;
  fields: HydrationField[];
}

export type RelationHydration =
  SimpleRelationHydration | CompositeRelationHydration;

export function isComposite(
  h: RelationHydration,
): h is CompositeRelationHydration {
  return "fields" in h;
}

function mergeColumns(
  existing: unknown,
  columns: string[],
): Record<string, boolean> {
  const existingObj = (existing as Record<string, boolean>) ?? {};
  return {
    ...existingObj,
    ...Object.fromEntries(columns.map((column) => [column, true])),
  };
}

function applyFields(
  relation: Record<string, unknown>,
  fields: HydrationField[],
): void {
  for (const field of fields) {
    if ("path" in field) {
      let node = relation;

      for (const relationName of field.path) {
        if (!node.with) {
          node.with = {};
        }
        const withObj = node.with as Record<string, unknown>;

        if (!withObj[relationName]) {
          withObj[relationName] = {};
        }
        node = withObj[relationName] as Record<string, unknown>;
      }

      node.columns = mergeColumns(node.columns, field.columns);
    } else {
      relation.columns = mergeColumns(relation.columns, field.columns);
    }
  }
}

function buildCompositeValue(node: unknown, fields: HydrationField[]): unknown {
  if (node == null) return undefined;
  if (Array.isArray(node)) {
    return node.map((item) => buildCompositeValue(item, fields));
  }

  if (typeof node !== "object") return undefined;

  const result: Record<string, unknown> = {};

  for (const field of fields) {
    if ("path" in field) {
      const nested = extractHydrationValue(node, field.path);
      const projected = projectColumns(nested, field.columns);
      const key = field.as ?? field.path[field.path.length - 1];
      if (!key) continue;
      result[key] = projected;
    } else {
      const record = node as Record<string, unknown>;
      if (field.columns.length === 1) {
        const key = field.as ?? field.columns[0]!;
        result[key] = record[field.columns[0]!];
      } else {
        for (const column of field.columns) {
          result[column] = record[column];
        }
      }
    }
  }
  return result;
}

export interface AggregateCount {
  table: PgTable;
  column: PgColumn;
  as: string;
}

export type EntityDefinition<
  TRaw extends { id: number | string },
  TFinal = TRaw,
> = {
  table: PgTable;
  fields: Record<string, SearchableField>;
  queryKey: keyof typeof db.query;
  idColumn: PgColumn;
  sorts?: Record<string, PgColumn | SQL>;
  defaultSort?: SortParams;
  aggregates?: AggregateCount[];
  hydrations?: RelationHydration[];
};

export function buildHydrationWith(
  hydrations: RelationHydration[],
): Record<string, unknown> {
  const root: Record<string, unknown> = {};

  for (const hydration of hydrations) {
    if (hydration.path.length === 0) {
      throw new Error("Hydration path cannot be empty");
    }

    let current = root;

    for (let i = 0; i < hydration.path.length; i++) {
      const relationName = hydration.path[i];

      if (!relationName) {
        throw new Error("Hydration path contains an empty relation name");
      }

      const isLast = i === hydration.path.length - 1;

      if (!current[relationName]) {
        current[relationName] = {};
      }

      const relation = current[relationName] as Record<string, unknown>;

      if (isLast) {
        if (isComposite(hydration)) {
          applyFields(relation, hydration.fields);
        } else {
          relation.columns = mergeColumns(relation.columns, hydration.columns);
        }
      } else {
        if (!relation.with) {
          relation.with = {};
        }
        current = relation.with as Record<string, unknown>;
      }
    }
  }

  return root;
}

function projectColumns(value: unknown, columns: string[]): unknown {
  if (columns.length === 0) return value;

  const pick = (item: unknown): unknown => {
    if (item == null || typeof item !== "object") return item;
    const record = item as Record<string, unknown>;
    return columns.length === 1
      ? record[columns[0]!]
      : Object.fromEntries(columns.map((c) => [c, record[c]]));
  };

  return Array.isArray(value) ? value.map(pick) : pick(value);
}

export function extractHydrationValue(value: unknown, path: string[]): unknown {
  if (path.length === 0) {
    return value;
  }

  const [currentKey, ...remainingPath] = path;

  if (!currentKey || value == null) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return value.map((item) => extractHydrationValue(item, path)).flat();
  }

  if (typeof value !== "object") {
    return undefined;
  }

  const next = (value as Record<string, unknown>)[currentKey];
  return extractHydrationValue(next, remainingPath);
}

export async function hydrateWithRelations<
  TRaw extends { id: number | string },
>(
  queryKey: keyof typeof db.query,
  idColumn: PgColumn,
  data: TRaw[],
  hydrations: RelationHydration[],
): Promise<(TRaw & Record<string, unknown>)[]> {
  if (data.length === 0 || hydrations.length === 0) {
    return data as (TRaw & Record<string, unknown>)[];
  }

  const ids = data.map((item) => item.id);

  const withClause = buildHydrationWith(hydrations);

  const queryable = db.query[queryKey] as {
    findMany: (args: unknown) => Promise<Record<string, unknown>[]>;
  };

  const enriched = await queryable.findMany({
    where: inArray(idColumn, ids),
    columns: {
      id: true,
    },
    with: withClause,
  });

  const map = new Map(enriched.map((row) => [row.id as number | string, row]));

  return data.map((item) => {
    const row = map.get(item.id);

    if (!row) {
      return item as TRaw & Record<string, unknown>;
    }

    const extra: Record<string, unknown> = {};

    for (const hydration of hydrations) {
      const outputKey =
        hydration.as ?? hydration.path[hydration.path.length - 1];
      if (!outputKey) continue;

      const node = extractHydrationValue(row, hydration.path);

      extra[outputKey] = isComposite(hydration)
        ? buildCompositeValue(node, hydration.fields)
        : projectColumns(node, hydration.columns);
    }

    return {
      ...item,
      ...extra,
    };
  });
}
