import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "../db";
import { PAGELIMITSEC, PAGESIZEMAX, PAGESIZEMIN, BY, DIR } from "@/config";
import {
  ilike,
  gte,
  lte,
  arrayContains,
  eq,
  inArray,
  desc,
  asc,
  and,
  count,
  sql,
  SQL,
} from "drizzle-orm";

type Hop = {
  table: PgTable;
  on: [PgColumn, PgColumn]; // Enlace entre la columna de la tabla anterior y la columna de la tabla actual.
};

type Operator = "ilike" | "eq" | "gte" | "lte" | "arrayContains" | "fuzzy"; // Necesitamos que sea el motor y no nostros quien decida que operador usar.

export type SearchableField =
  | {
      type: "direct";
      column: PgColumn;
      operator: Operator;
      threshold?: number;
    }
  | {
      type: "relation";
      path: [Hop, ...Hop[]];
      column: PgColumn;
      operator: Operator;
      threshold?: number;
    };

// Definción para paginar las queries.

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  skipCount?: boolean;
}

// Definición para ordenación de las queries.

export type SortParams = {
  by?: string;
  dir?: string;
};

// Definición de los parámetros de búsqueda.

export type SearchParams = {
  filters: Record<string, unknown>;
  pagination?: PaginationParams;
  sort?: SortParams;
};

// Definición del tipo de tabla a través de la que se realiza la querie.

export type EntityDefinition<TRaw extends { id: number }, TFinal = TRaw> = {
  table: PgTable;
  fields: Record<string, SearchableField>;
  queryKey: keyof typeof db.query; // clave en db.query, ej: "books"
  idColumn: PgColumn;
  hydrations?: RelationHydration[];
};

// Definición para los parámetros de respuesta.

export type SearchResult<T> = {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
};

// Relaciones Hydration.

export type RelationHydration = {
  path: string[];
  columns: string[];
  as?: string;
};

// Definición de que ha de hacer el motor con cada operador:

export function buildFieldCondition(field: SearchableField, value: unknown) {
  //Tenemos que elegir la condición según el operador, sobre la columna final
  let condition;

  switch (field.operator) {
    case "ilike":
      condition = ilike(field.column, `%${value}%`);
      break;
    case "eq":
      condition = eq(field.column, value);
      break;
    case "gte":
      condition = gte(field.column, value);
      break;
    case "lte":
      condition = lte(field.column, value);
      break;
    case "arrayContains":
      condition = arrayContains(field.column, [value]);
      break;
    case "fuzzy": {
      const threshold = field.threshold ?? 0.2;
      condition = sql`similarity(${field.column}, ${value}) > ${threshold}`;
      break;
    }
  }

  // Si el campo es directo
  if (field.type == "direct") return condition;

  // Si es una relación hay que crear una subquery con los joins pertinentes.
  /**
   *  TypeScript asigna a subquery un tipo muy específico (el de "select desde esta tabla, sin joins"). Cuando luego hacemos
   *  subquery = subquery.innerJoin(...), el resultado de .innerJoin() es un tipo distinto (el de "select con un join añadido")
   *  y TypeScript no te deja reasignar esa variable, porque su tipo original no incluye esa forma nueva.
   *  Cada .innerJoin(), .where(), etc. va cambiando el tipo del objeto query, y por defecto Drizzle no permite "ir mutando"
   *  la variable con reasignaciones sueltas.
   */
  let subquery = db
    .select({ id: field.path[0].on[1] })
    .from(field.path[0].table)
    .$dynamic(); // Es importantísimo añadir $dynamic()

  for (let i = 1; i < field.path.length; i++) {
    const hop = field.path[i];
    if (!hop) continue;
    subquery = subquery.innerJoin(hop.table, eq(hop.on[0], hop.on[1]));
  }

  subquery = subquery.where(condition);

  return inArray(field.path[0].on[0], subquery);
}

// Función para recorrer todos los filtros

export function buildConditions(
  fieldsMap: Record<string, SearchableField>,
  filters: Record<string, unknown>,
) {
  const conditions = [];
  let relevance: SQL | undefined;

  for (const key in filters) {
    const value = filters[key];
    const field = fieldsMap[key];

    if (value === undefined || value === "") continue;

    if (!field) {
      throw new Error(`Unknown search field: ${key}`);
    }

    conditions.push(buildFieldCondition(field, value));
    if (field.type === "direct" && field.operator === "fuzzy") {
      relevance = sql`similarity(${field.column}, ${value})`;
    }
  }

  return { conditions, relevance };
}

// Función para aplicar la paginación.

export function applyPagination<
  T extends { limit: Function; offset: Function },
>(
  query: T,
  { page = PAGESIZEMIN, pageSize = PAGESIZEMAX }: PaginationParams,
): { query: T; page: number; pageSize: number } {
>(
  query: T,
  { page = PAGESIZEMIN, pageSize = PAGESIZEMAX }: PaginationParams,
): { query: T; page: number; pageSize: number } {
  const safePageSize = Math.min(pageSize, PAGELIMITSEC); // Límite máximo evitar un ataque de denegación de servicio por peticiones enormes.
  const safePage = Math.max(page, PAGESIZEMIN);
  const offset = (safePage - 1) * safePageSize;

  return {
    query: query.limit(safePageSize).offset(offset),
    page: safePage,
    pageSize: safePageSize,
  };
}

// Función para ordenar la salida de datos.

export function applySorting<T extends { orderBy: Function }>(
  query: T,
  sortableFields: Record<string, PgColumn | SQL>,
  sortBy?: string,
  sortDir?: string,
): T {
  if (sortBy === undefined || sortBy === "undefined" || sortBy === "") {
    sortBy = "id";
  }

  const column = sortableFields[sortBy];
  if (!column) return query;
  if (sortDir == "desc") return query.orderBy(desc(column));
  return query.orderBy(asc(column));
}

// Función para que la base de datos sepa correctamente que columna escoger en base a SearchFields.

export function getSortableColumns(
  fieldsMap: Record<string, SearchableField>,
): Record<string, PgColumn> {
  const sortable: Record<string, PgColumn> = {};

  for (const key in fieldsMap) {
    const field = fieldsMap[key];
    if (field && field.type === "direct") {
      sortable[key] = field.column;
    }
  }

  return sortable;
}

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
        relation.columns = Object.fromEntries(
          hydration.columns.map((column) => [column, true]),
        );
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

// Función para las relaciones Hydrate:

export async function hydrateWithRelations<TRaw extends { id: number }>(
  queryKey: keyof typeof db.query,
  idColumn: PgColumn,
  data: TRaw[],
  hydrations: RelationHydration[],
): Promise<(TRaw & Record<string, unknown>)[]> {
  if (data.length === 0 || hydrations.length === 0) {
    return data as (TRaw & Record<string, unknown>)[];
  }

  const ids = data.map((item) => item.id);

  // ============================================================
  // NUEVO: construimos dinámicamente el "with" de Drizzle
  // a partir de los paths de hydration.
  // ============================================================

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

  const map = new Map(enriched.map((row) => [row.id as number, row]));

  return data.map((item) => {
    const row = map.get(item.id);

    if (!row) {
      return item as TRaw & Record<string, unknown>;
    }

    const extra: Record<string, unknown> = {};

    for (const hydration of hydrations) {
      const outputKey = hydration.as ?? hydration.path[0];

      if (!outputKey) {
        continue;
      }

      const value = extractHydrationValue(row, hydration.path);

      extra[outputKey] = value;
    }

    return {
      ...item,
      ...extra,
    };
  });
}

// Función genérica para la generación de queries.

export async function searchEntities<TRaw extends { id: number }>(
  entity: EntityDefinition<TRaw>,
  { filters, pagination = {}, sort }: SearchParams,
): Promise<SearchResult<TRaw & Record<string, unknown>>> {
  const { conditions, relevance } = buildConditions(entity.fields, filters);
  const sortableFields: Record<string, PgColumn | SQL> = getSortableColumns(
    entity.fields,
  );
  if (relevance) sortableFields.relevance = relevance;

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const sortBy = sort?.by ?? (relevance ? BY : undefined);
  const sortDir = sort?.dir ?? (relevance ? DIR : undefined);
  const skipCount = pagination.skipCount ?? false;

  const totalCount = skipCount
    ? -1
    : ((
        await db
          .select({ count: count() })
          .from(entity.table)
          .where(whereClause)
      )[0]?.count ?? 0);

  let query = db.select().from(entity.table).where(whereClause).$dynamic();

  query = applySorting(query, sortableFields, sortBy, sortDir);

  const {
    query: paginatedQuery,
    page,
    pageSize,
  } = applyPagination(query, pagination);
  const {
    query: paginatedQuery,
    page,
    pageSize,
  } = applyPagination(query, pagination);

  let data = (await paginatedQuery) as TRaw[];

  if (entity.hydrations?.length) {
    data = await hydrateWithRelations(
      entity.queryKey,
      entity.idColumn,
      data,
      entity.hydrations,
    );
  }
  const totalPages = skipCount ? -1 : Math.ceil(totalCount / pageSize) || 1;

  return {
    data,
    meta: {
      total: totalCount,
      page,
      pageSize,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}
