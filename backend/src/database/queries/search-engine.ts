import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "../db";
import { type EntityDefinition, hydrateWithRelations } from "./hydrance";
import { PAGELIMITSEC, PAGESIZEMAX, PAGESIZEMIN, BY, DIR } from "@/config";
import { discussions, books } from "@ft/shared/schema";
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
  or,
  count,
  sql,
  SQL,
} from "drizzle-orm";

type Hop = {
  table: PgTable;
  on: [PgColumn, PgColumn]; // Enlace entre la columna de la tabla anterior y la columna de la tabla actual.
};

type Operator =
  | "ilike"
  | "eq"
  | "gte"
  | "lte"
  | "arrayContains"
  | "fuzzy"
  | "word_similarity"
  | "strict_word_similarity"; // Necesitamos que sea el motor y no nostros quien decida que operador usar.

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

// Definición de que ha de hacer el motor con cada operador:

export function buildFieldCondition(field: SearchableField, value: unknown) {
  //Tenemos que elegir la condición según el operador, sobre la columna final
  let condition: SQL | undefined;

  if (Array.isArray(value)) {
    if (value.length === 0) return undefined;
    const conditions = value.map((v: unknown) => {
      switch (field.operator) {
        case "ilike":
          return ilike(field.column, `%${v}%`);
        case "eq":
          return eq(field.column, v);
        case "gte":
          return gte(field.column, v);
        case "lte":
          return lte(field.column, v);
        case "arrayContains":
          return arrayContains(field.column, [v]);
        case "word_similarity": {
          const threshold = field.threshold ?? 0.2;
          return sql`word_similarity(${field.column}, ${v}) > ${threshold}`;
        }
        case "strict_word_similarity": {
          const threshold = field.threshold ?? 0.2;
          return sql`strict_word_similarity(${field.column}, ${v}) > ${threshold}`;
        }
        case "fuzzy": {
          const threshold = field.threshold ?? 0.2;
          return sql`similarity(${field.column}, ${v}) > ${threshold}`;
        }
        default:
          return ilike(field.column, `%${v}%`);
      }
    });
    condition = or(...(conditions as SQL[]));
  } else {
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
      case "word_similarity": {
        const threshold = field.threshold ?? 0.2;
        condition = sql`word_similarity(${field.column}, ${value}) > ${threshold}`;
        break;
      }
      case "strict_word_similarity": {
        const threshold = field.threshold ?? 0.2;
        condition = sql`strict_word_similarity(${field.column}, ${value}) > ${threshold}`;
        break;
      }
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

    const cond = buildFieldCondition(field, value);
    if (!cond) continue;
    conditions.push(cond);
    if (field.type === "direct" && field.operator === "fuzzy") {
      if (Array.isArray(value)) {
        relevance = sql`similarity(${field.column}, ${value[0]})`;
      } else {
        relevance = sql`similarity(${field.column}, ${value})`;
      }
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
    if (field?.type === "direct") {
      sortable[key] = field.column;
    }
  }

  return sortable;
}

// Función genérica para la generación de queries.

export async function searchEntities<TRaw extends { id: number | string }>(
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

  // Después de obtener la página de contactos cruda se comprueba si esa entidad tiene hydrations configuradas.
  // Si las tiene se llama a la función que devuelve los datos ya combinados.
  let data = (await paginatedQuery) as TRaw[];

  if (entity.hydrations?.length) {
    data = await hydrateWithRelations(
      entity.queryKey,
      entity.idColumn,
      data,
      entity.hydrations,
    );
  }

  // Compute discussion counts for book results when needed.
  if (data.length > 0 && entity.table === books) {
    const ids = data.map((item) => item.id);
    const countRows = await db
      .select({ bookId: discussions.bookId, count: count() })
      .from(discussions)
      .where(inArray(discussions.bookId, ids as number[]))
      .groupBy(discussions.bookId);
    const countMap = new Map<number, number>();
    for (const row of countRows) {
      countMap.set(row.bookId as number, row.count as number);
    }
    data = data.map((item) => ({
      ...item,
      discussionCount: countMap.get(item.id as number) ?? 0,
    })) as typeof data;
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
