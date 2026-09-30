import {
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { ApiMetaResponse } from "@/lib/fetch";
import { Discussion } from "@/types";
import Link from "next/link";

export default function DiscussionTable({
  discussions,
}: {
  discussions: Discussion[];
  meta: ApiMetaResponse;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{"ID"}</TableHead>
          <TableHead>{"TITLE"}</TableHead>
          <TableHead>{"UPDATED DATE"}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {discussions.map((d) => (
          <TableRow key={d.id}>
            <TableCell>{d.id}</TableCell>
            <TableCell>
              <Link href={`/discussions/${d.id}`}>{d.title}</Link>
            </TableCell>
            <TableCell>{d.updatedAt?.toString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
