import {
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Agent } from "@/types";
import Link from "next/link";

export default function AgentsBooksTable({ agent }: { agent: Agent }) {
  return (
    <div className="w-full overflow-x-auto">
      <Table className="w-max min-w-full">
        <TableHeader>
          <TableRow>
            {agent.booksCover.map((book) => (
              <TableHead
                key={book.id}
                className="min-w-40 max-w-40 whitespace-normal wrap-break-word text-center"
              >
                {book.title}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          <TableRow>
            {agent.booksCover.map((book) => (
              <TableCell
                key={book.id}
                className="min-w-40 text-center align-top"
              >
                <Link href={`/books/${book.id}`} className="inline-block">
                  {book.cover && (
                    <img
                      src={book.cover}
                      alt={`Portada de ${book.title}`}
                      width={120}
                      height={180}
                      className="mx-auto rounded-md object-cover transition-transform hover:scale-105"
                    />
                  )}
                </Link>
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
