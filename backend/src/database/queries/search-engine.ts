import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "../db";
import { type EntityDefinition, hydrateWithRelations } from "./hydrance";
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
  tieBreaker?: PgColumn,
): T {
  if (sortBy === undefined || sortBy === "") {
    return query;
  }

  const column = sortableFields[sortBy];
  if (!column) return query;

  const primaryOrder = sortDir == "desc" ? desc(column) : asc(column);

  if (tieBreaker && sortBy !== "id") {
    const tieBreakerOrder =
      sortDir == "desc" ? desc(tieBreaker) : asc(tieBreaker);
    return query.orderBy(primaryOrder, tieBreakerOrder);
  }

  return query.orderBy(primaryOrder);
}

// Función para que la base de datos sepa correctamente que columna escoger en base a SearchFields.

export function getSortableColumns(
  fieldsMap: Record<string, SearchableField>,
): Record<string, PgColumn | SQL> {
  const sortable: Record<string, PgColumn | SQL> = {};

  for (const key in fieldsMap) {
    const field = fieldsMap[key];
    if (field?.type === "direct") {
      sortable[key] = field.column;
    }
  }

  return sortable;
}

// Asocia un conteo agregado a cada fila: cuenta filas de `table` agrupadas por
// `column` (FK al id de la entidad), restringidas a los ids de la página actual,
// y adjunta cada total (0 si no existe) mediante `attach`. Los agregados se
// declaran en `EntityDefinition.aggregates`.
async function attachCounts<T extends { id: number | string }>(
  data: T[],
  countColumn: PgColumn,
  countTable: PgTable,
  attach: (row: T, total: number) => T,
): Promise<T[]> {
  if (data.length === 0) return data;

  const ids = data.map((item) => item.id);
  const countRows = await db
    .select({ groupKey: countColumn, total: count() })
    .from(countTable)
    .where(inArray(countColumn, ids as number[]))
    .groupBy(countColumn);

  const totals = new Map<unknown, number>();
  for (const row of countRows) {
    totals.set(row.groupKey, Number(row.total));
  }

  return data.map((item) => attach(item, totals.get(item.id) ?? 0));
}

// Resuelve el orden efectivo de una búsqueda. Precedencia: 1) `sort` explícito
// (`by`/`dir`; `by` sin `dir` usa ascendente); 2) relevancia si hubo búsqueda
// difusa; 3) `defaultSort` de la entidad (o id ascendente). Un `by` desconocido
// cae al orden por defecto para evitar paginación no determinista.
function resolveSort(
  sortable: Record<string, PgColumn | SQL>,
  fallbackSort: SortParams,
  relevance: SQL | undefined,
  sort?: SortParams,
): { by: string; dir: string } {
  const fallback = relevance
    ? { by: BY, dir: DIR }
    : { by: fallbackSort.by ?? "id", dir: fallbackSort.dir ?? "asc" };

  if (sort?.by !== undefined) {
    return {
      by: sortable[sort.by] ? sort.by : fallback.by,
      dir: sort.dir ?? "asc",
    };
  }
  if (sort?.dir !== undefined) {
    return { by: fallback.by, dir: sort.dir };
  }
  return fallback;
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
  if (entity.sorts) {
    Object.assign(sortableFields, entity.sorts);
  }
  if (relevance) sortableFields.relevance = relevance;

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const fallbackSort = entity.defaultSort ?? { by: "id", dir: "asc" };
  const { by: sortBy, dir: sortDir } = resolveSort(
    sortableFields,
    fallbackSort,
    relevance,
    sort,
  );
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

  query = applySorting(query, sortableFields, sortBy, sortDir, entity.idColumn);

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

  // Adjunta los agregados declarados por la entidad (conteos de comentarios,
  // discusiones, etc.). La columna de agrupación debe ser una FK al
  // `idColumn` de la entidad.
  for (const aggregate of entity.aggregates ?? []) {
    data = await attachCounts(
      data,
      aggregate.column,
      aggregate.table,
      (item, total) =>
        ({ ...item, [aggregate.as]: total }) as TRaw & Record<string, unknown>,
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
