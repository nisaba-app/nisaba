export type FavouriteEntry = {
  bookId: number;
  id: number;
  title: string;
  localCoverPath: string | null;
  externalCoverUrl: string | null;
  authors: string[];
};
