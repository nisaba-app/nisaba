import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "../db"
import { ilike, gte, lte, arrayContains, eq, inArray, desc, asc} from "drizzle-orm"


type Hop = {
    table: PgTable;
    on: [PgColumn, PgColumn];           // Enlace entre la columna de la tabla anterior y la columna de la tabla actual.
}

type Operator = "ilike" | "eq" | "gte" | "lte" | "arrayContains";  // Necesitamos que sea el motor y no nostros quien decida que operador usar.


export type SearchableField = {
    type: "direct";
    column: PgColumn;
    operator: Operator;
} | {
    type: "relation";
    path: Hop[];
    column: PgColumn
    operator: Operator;
};


// Definción para paginar las queries.

export interface PaginationParams {
    page?: number;
    pageSize?: number;
};


// Definición de que ha de hacer el motor con cada operador:
 
export function buildFieldCondition(field: SearchableField, value: unknown) {
    //Tenemos que elegir la condición según el operador, sobre la columna final
    let condition;

    switch(field.operator) {
        case "ilike":
            condition = ilike(field.column, `%${value}%`);
            break ;
        case "eq":
            condition = eq(field.column, value);
            break ;
        case "gte":
            condition = gte(field.column, value);
            break ;
        case "lte":
            condition = lte(field.column, value);
            break ;
        case "arrayContains":
            condition = arrayContains(field.column, [value]);
            break ;
    }
 
    // Si el campo es directo
    if (field.type == "direct")
        return condition;

    // Si es una relación hay que crear una subquery con los joins pertinentes.
    /**
     *  TypeScript asigna a subquery un tipo muy específico (el de "select desde esta tabla, sin joins"). Cuando luego hacemos
     *  subquery = subquery.innerJoin(...), el resultado de .innerJoin() es un tipo distinto (el de "select con un join añadido") 
     *  y TypeScript no te deja reasignar esa variable, porque su tipo original no incluye esa forma nueva. 
     *  Cada .innerJoin(), .where(), etc. va cambiando el tipo del objeto query, y por defecto Drizzle no permite "ir mutando"
     *  la variable con reasignaciones sueltas. 
     */   
    let subquery = db.select({ id: field.path[0].on[1]}).from(field.path[0].table).$dynamic();  // Es importantísimo añadir $dynamic()

    for ( let i = 1; i < field.path.length; i++ ) {
    const hop = field.path[i];
    subquery = subquery.innerJoin(hop.table, eq(hop.on[0], hop.on[1]));
    }

    subquery = subquery.where(condition);

    return inArray(field.path[0].on[0], subquery);

}

// Función para recorrer todos los filtros

export function buildConditions(fieldsMap: Record<string, SearchableField>, filters: Record<string, unknown>){
    const conditions = []

    for(const key in filters){
        const value = filters[key];
        const field = fieldsMap[key];

    if (value === undefined || value === "") continue;

    if (!field) {
        throw new Error(`Unknown search field: ${key}`);
    }
    
    conditions.push(buildFieldCondition(field, value));
    }
    
    return conditions;
}

// Función para aplicar la paginación.

export function applyPagination<T extends { limit: Function; offset: Function }>(
    query: T,
    { page = 1, pageSize = 20 } : PaginationParams
): T {
    const safePageSize = Math.min(pageSize, 100);       // Límite máximo evitar un ataque de denegación de servicio por peticiones enormes.
    const offset = (page - 1) * safePageSize;

    return query.limit(safePageSize).offset(offset);
} 


// Función para ordenar la salida de datos.

export function applySorting<T extends { orderBy: Function }>(
    query: T,
    sortableFields: Record<string, PgColumn>,
    sortBy?: string,
    sortDir: "asc" | "desc" = "asc"
): T {
    if (!sortBy) return query;

    const column = sortableFields[sortBy];
    if (!column) return query;

    return query.orderBy(sortDir === "desc" ? desc(column) : asc(column));
}


// Función para que la base de datos sepa correctamente que columna escoger en base a SearchFields.

export function getSortableColumns(fieldsMap: Record<string, SearchableField>): Record<string, PgColumn> {

    const sortable: Record<string, PgColumn> = {};

    for (const key in fieldsMap) {
        const field = fieldsMap[key];
        if (field.type === "direct") {
            sortable[key] = field.column;
        }
    }

    return sortable;
}