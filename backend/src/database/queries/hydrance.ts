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
 *  sorts?: claves ordenables adicionales aparte de los campos directos, que pueden
 *  ser columnas o expresiones SQL (por ejemplo un conteo calculado con subquery).
 *
 *  defaultSort?: orden aplicado cuando la petición no especifica ni relevancia ni
 *  ordenación explícita (pareja by/dir).
 *
 *  aggregates?: conteos agregados (p.ej. nº de comentarios por discusión) que se
 *  adjuntan a cada fila tras la búsqueda. Es configuración de la propia entidad,
 *  pero el motor de búsqueda genérico es quien los adjunta.
 *
 *  hydrations?: es un campo opcional que define las relaciones a traer. Si está vacío no se
 *  establece ninguna relación de hydrance.
 */

/**
 *  Conteo agregado por fila: cuenta las filas de `table` cuyo `column`
 *  referencia el id de la entidad (FK → idColumn) y las adjunta a cada
 *  resultado bajo el nombre `as` (con 0 cuando no hay ninguna).
 */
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
  queryKey: keyof typeof db.query; // clave en db.query, ej: "books"
  idColumn: PgColumn;
  sorts?: Record<string, PgColumn | SQL>;
  defaultSort?: SortParams;
  aggregates?: AggregateCount[];
  hydrations?: RelationHydration[];
};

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

  // Para finalizar devolvemos el objeto root con todas las relaciones anidadas correctamente.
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
  const map = new Map(enriched.map((row) => [row.id as number | string, row]));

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
      const outputKey =
        hydration.as ?? hydration.path[hydration.path.length - 1];
      if (!outputKey) continue;

      const node = extractHydrationValue(row, hydration.path);

      extra[outputKey] = isComposite(hydration)
        ? buildCompositeValue(node, hydration.fields)
        : projectColumns(node, hydration.columns);
    }

    // Combinamos el objeto original con las propiedades extraidas y devuelve el objeto combinado.
    return {
      ...item,
      ...extra,
    };
  });
}
