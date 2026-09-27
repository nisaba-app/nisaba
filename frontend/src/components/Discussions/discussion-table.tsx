import { Discussion } from "@/lib/fetch/";
import { Table, TableHeader, TableHead, TableRow, TableBody, TableCell } from "@/components/ui/table";
import  Link  from "next/link"

type DiscussionTableProps = {
    discussions: Discussion[];
}

export default function DiscussionTable({ discussions }: DiscussionTableProps) {
    return(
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
                                <Link href={`/discussion/${d.id}`}>{d.title}</Link>
                            </TableCell>
                            <TableCell>{d.updatedAt?.toString()}</TableCell>
                    </TableRow>
                    ))}
            </TableBody>

        </Table>       
    )
}

