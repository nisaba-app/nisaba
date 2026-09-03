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

/**
 *  Definición del tipo de tabla a través de la que se realiza la querie.
 *  Agrupa toda la información necesaria sobre una entidad concreta
 *  para que el motor genérico pueda buscar/filtrar o enriquecer la respuesta.
 *
 *  <TRaw extends { id: number }> : es un genérico de Typescript, y establece que,
 *  esta definción sirve para cualquier tipo TRaw mientras contenga un campo id:number.
 *  Esto es importante porque la lógica del hydrance necesita del "id" para cruzar
 *  los campos.
 *
 *  table: la tabla de Drizzle sobre la que se hace la búsqueda.
 *
 *  fields: diccionario de campos filtrables.
 *
 *  queryKey: es el nombre, como string, que va a tener la tabla dentro de la querie (db.query)
 *  Es importante porque la Relational Query API de Drizzle exige acceder a la tabla por nombre,
 *  y no por el objeto tabla (db.query[queryKey].findMany(...)).
 *
 *  idColumn: la columna "id" real de Drizzle("books.id") para poder construir en las funciones
 *  la estructura inArray(idColumsn, id) sin que la función tenga que adivinar cual es el id de
 *  cada tabla.
 *
 *  hydrations?: es un campo opcional que define las relaciones a traer. Si está vacío no se
 *  establece ninguna relación de hydrance.
 */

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

/**
 *  Relaciones Hydration. Describimos una relación que queremos añadir al resultado.
 *  Es útil para poder anidar cada columna sin necesidad de utilizar el "with".
 *
 *  path: es la cadena de nombres de las relaciones que hay que atravesar para llegar
 *        al dato final, en el mismo orden y con los mismos nombres que se usaron en
 *        el fichero de relaciones. Es un array porque es necesario para poder movernos
 *        entre cualquier número de tablas.
 *
 *  columns: columnas que queremos traer de la tabla final. Es un array para poder traer
 *           cualquier número de columnas de la tabla.
 *
 *  as: nombre que le queremos dar al resultado final.
 */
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

/**
 *  Función que se encarga de traducir la configuración al with de Drizzle.
 *  Sin esta función tendríamos que escribir a mano un objeto with distinto para cada combinación de relaciones,
 *  con toda la anidación manual ({ agents: { with: { agent: { columns: {...} } } } }).
 *  Esta función lo automatiza a partir de una lista plana y legible de paths.
 *
 *  La función recibe el array de configuraciónes "RelationHydration[]" y devuelve un objeto
 *  del mismo tipo que espera Drizzle en el parámetro "with" de findMany().
 *  Transformamos esto:
 *                 [{ path: ["agents", "agent"], columns: ["name"] }]
 *  en esto:
 *                 { agents: { with: { agent: { columns: { name: true } } } } }
 */

export function buildHydrationWith(
  hydrations: RelationHydration[],
): Record<string, unknown> {
  // Objeto que se irá construyendo
  const root: Record<string, unknown> = {};

  // Bucle que recorre cada configuración de la relación por separado (una vez por
  // cada objeto [boosk, agents, dominions...])
  for (const hydration of hydrations) {
    if (hydration.path.length === 0) {
      throw new Error("Hydration path cannot be empty");
    }

    // current es un puntero que muestra el nivel en el que estamos a medida que avanzamos
    // por el path.
    let current = root;

    // Bucle interno que recorre cada "salto" del path paso paso.
    // Ej: ["agents", "agent"], i = 0 => RelationName = "agents", i = 1 => RelationName = "agent"
    for (let i = 0; i < hydration.path.length; i++) {
      const relationName = hydration.path[i];

      if (!relationName) {
        throw new Error("Hydration path contains an empty relation name");
      }

      // El último salto es el que nos interesa, porque es donde se encuentra las columnas que queremos
      // retornar. Si no lo es seguimos anidando con "with"
      const isLast = i === hydration.path.length - 1;

      // Si current todavía no tiene una entrada para este nombre de la relación, esta se crea vacía.
      // Es importante porque dos hydrations pueden compartir el primer tramo del path.
      if (!current[relationName]) {
        current[relationName] = {};
      }

      // Guardamos una referencia directa al objeto creado para evitar escribir "current[relationName]" a cada paso
      const relation = current[relationName] as Record<string, unknown>;

      // Una vez alcanzamos el último salto del path pedimos las columnas.
      //
      // La línea hydration.columns es ["name"], por ello
      // Object.fromEntries([["name", true]]) lo convierte en { name: true },
      // y así Drizzle sabe que es la columna que tiene que traer, ya que es la sintaxis que espera.
      //
      // Si no es el último salto y que avanzar dentro de la relación y current se actualiza para apuntar al siguiente
      // nivel.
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

  // Para finalizar devolvemos el objeto root con todas las relaciones anidadas correctamente.
  return root;
}

/**
 *  Esta función se encarga de recorrer el resultado y extraer el valor final
 *
 *  Una vez Drizzle ejecuta la query con el with que acabamos de construir, el resultado viene anidado.
 *  Esta función hace el camino inverso dado el path y extrae el valor de la estructura anidada.
 */
export function extractHydrationValue(value: unknown, path: string[]): unknown {
  // Una vez no queden pasos en el path, significa que hemos alcanzado el valor que queremos devolver.
  if (path.length === 0) {
    return value;
  }

  // Separa el path en el paso en el que nos encontramos y lo que queda por recorrer.
  const [currentKey, ...remainingPath] = path;

  if (!currentKey || value == null) {
    return undefined;
  }

  // Si el valor actual es un array (por ejemplo, múltiples agentes), hay que aplicar la misma extracción
  // a cada elemento del array, no al array como un todo.
  // La función flat() se usa para aplanar el resultado en caso de que quedase un array de arrays.
  if (Array.isArray(value)) {
    return value.map((item) => extractHydrationValue(item, path)).flat();
  }

  // Si el valor no es ni array ni objeto no se puede seguir bajando así que devolvemos undefined en
  // lugar de bajar.
  if (typeof value !== "object") {
    return undefined;
  }

  // Función recursiva para extraer los datos.
  // Es una función recursiva donde recogemos el valor currentKey del objeto actual y se llama así misma con ese
  // subvalor y el resto del path para ir avanzando paso a paso.
  //
  // El resultado en Drizzle viene anidado con la estructura interna de las tablas intermedias agents[].agent.name
  // pero nosotros queremos un array plano de nombres. Esta función hace esa búsqueda de forma genérica sin necesidad
  // de escribir row.agents.map(a => a.agent.name) para cada relación.
  const next = (value as Record<string, unknown>)[currentKey];
  return extractHydrationValue(next, remainingPath);
}

/**
 *  Función que recibe la clave de db.query para la tabla en cuestión, la columna id real, los datos y
 *  obtenidos por la búsqueda principal (data), y la lista de relaciones a añadir. Devuelve una promesa
 *  con los mismo datos, pero con propiedades añadidas, por eso el tipo de insercción TRaw & Record<string, unknown>
 */

export async function hydrateWithRelations<TRaw extends { id: number }>(
  queryKey: keyof typeof db.query,
  idColumn: PgColumn,
  data: TRaw[],
  hydrations: RelationHydration[],
): Promise<(TRaw & Record<string, unknown>)[]> {
  if (data.length === 0 || hydrations.length === 0) {
    return data as (TRaw & Record<string, unknown>)[];
  }

  // Obtenemos los "ids" de los datos ya obentidos ("ej: libros si la busqueda ha sido en books").
  const ids = data.map((item) => item.id);

  // Construimos el objeto "with" que Drizzle necesita
  const withClause = buildHydrationWith(hydrations);

  // accedemos dinámicamente a la tabla correcta dentro de Relational Query API (por ejemplo, db.query.books).
  // es necesario el añadir el "as" porque TypeScript no puede inferir el tipo exacto al acceder dinámicamente
  // a la variable queryKey.
  const queryable = db.query[queryKey] as {
    findMany: (args: unknown) => Promise<Record<string, unknown>[]>;
  };

  // Query a la base de datos pidiendo que de la tabla en cuestión (por ejemplo: "books") me traiga las filas
  // cuyo "id" esté en esta lista y anida las relaciones con withClause
  const enriched = await queryable.findMany({
    where: inArray(idColumn, ids),
    columns: {
      id: true,
    },
    with: withClause,
  });

  // Convierte el array enriched en un Map indexado por "id" para ser capaces de buscar las relaciones que tiene
  // un componente con un "id" determinado en tiempo constante en lugar de recorrer el array entero cada vez.
  const map = new Map(enriched.map((row) => [row.id as number, row]));

  // Recorre los datos originales(data, ya paginados y ordenados) uno por uno. Después busca su fila en Map.
  return data.map((item) => {
    const row = map.get(item.id);

    if (!row) {
      return item as TRaw & Record<string, unknown>;
    }

    // Para cada relación configurada selecciona su nombre de salida y utilizamos la función extractHydrationValue
    // para extraer su valor real desde la fila anidada. Todo se va acumulando en el objeto extra.
    const extra: Record<string, unknown> = {};

    for (const hydration of hydrations) {
      const outputKey = hydration.as ?? hydration.path[0];

      if (!outputKey) {
        continue;
      }

      const value = extractHydrationValue(row, hydration.path);

      extra[outputKey] = value;
    }

    // Combinamos el objeto original con las propiedades extraidas y devuelve el objeto combinado.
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
