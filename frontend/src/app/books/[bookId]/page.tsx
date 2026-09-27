import { fetchBook, fetchDiscussions } from "@/lib/fetch";
import DiscussionTable from "@/components/Discussions/discussion-table";
import "tailwindcss";

export default async function BookPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const book = await params;
  const { data, error } = await fetchBook(book.bookId);
  const { data: discussions, error: discerror } = await fetchDiscussions(
    book.bookId,
  );

  if (error) return <p>{error.message}</p>;
  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-center">
          <h1> {data[0].title} </h1>
        </div>
        <div className="flex gap-8">
          {data[0].mdCoverImageUrl && (
            <img
              src={data[0].mdCoverImageUrl}
              alt={data[0].title}
              width="200"
              height="200"
            />
          )}
          <div className="flex flex-col gap-20">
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
        <h2>Discusiones</h2>
        <div className="flex flex-col items-center">
          {discerror ? (
            <p>{discerror.message}</p>
          ) : (
            <DiscussionTable discussions={discussions} />
          )}
          <p>Vamos a probar cosas</p>
        </div>
      </div>
    </>
  );
}
