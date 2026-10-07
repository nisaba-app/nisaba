export interface Book {
  title: string;
  author: string;
  cover: string;
  /** Stable transport id when mapped from ApiBook/Agent; absent for hand-built fixtures. */
  id?: string | number;
  /** Origin of the display row; used only for key/value disambiguation. */
  kind?: "book" | "agent";
}
