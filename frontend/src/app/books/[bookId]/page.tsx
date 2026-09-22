import { fetchBook } from "@/lib/fetch";
import Image from "next/image";
import "tailwindcss";

export default async function BookPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const book = await params;
  const { data, error } = await fetchBook(book.bookId);

  if (error) return <p>{error.message}</p>;
  return (
    <>
      <div className="flex-col">
        <h1> {data[0].title} </h1>
        <div className="flex">
          {data[0].mdCoverImageUrl && (
            <img
              src={data[0].mdCoverImageUrl}
              alt={data[0].title}
              width="100"
              height="200"
            />
          )}
          <div className="flex-col">
            <ul>
              {data[0].contributors.map((a, i) => (
                <li key={i}>
                  {a.author}: {a.role}
                </li>
              ))}
            </ul>
            <div>
              {"Genres"}:{" "}
              {data[0].genre.map((c, i) => (
                <span key={i}>
                  {c}
                  {data[0].genre.length - 1 != i && ", "}
                </span>
              ))}
            </div>
            <div>
              {"Domain"}: {data[0].domain}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
