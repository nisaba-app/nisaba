// A helper function to transform `Date` type to `string`
export type Serialized<T> = {
  [K in keyof T]: T[K] extends Date
    ? string
    : T[K] extends Date | null
      ? string | null
      : T[K];
};

// Recursive version
//export type Serialized<T> =
//  T extends Date ? string
//  : T extends (infer U)[] ? Serialized<U>[]
//  : T extends object ? { [K in keyof T]: Serialized<T[K]> }
//  : T;
