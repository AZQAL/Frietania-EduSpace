import type { TryoutListItem } from "@/lib/queries/tryouts";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

export function TryoutTable({ tryouts }: { tryouts: TryoutListItem[] }) {
  if (tryouts.length === 0) {
    return <p className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Belum ada Try Out.</p>;
  }
  return (
    <div className="rounded-xl border bg-white">
      <Table>
        <TableHeader><TableRow>
          <TableHead>Judul</TableHead><TableHead>Mapel</TableHead><TableHead>Tipe</TableHead>
          <TableHead>Durasi</TableHead><TableHead>Status</TableHead>
        </TableRow></TableHeader>
        <TableBody>{tryouts.map((tryout) => (
          <TableRow key={tryout.id}>
            <TableCell className="font-medium">{tryout.title}</TableCell>
            <TableCell>{tryout.subject?.name ?? "—"}</TableCell>
            <TableCell className="capitalize">{tryout.type}</TableCell>
            <TableCell>{tryout.duration_minutes} menit</TableCell>
            <TableCell>{tryout.is_published ? "Published" : "Draft"}</TableCell>
          </TableRow>
        ))}</TableBody>
      </Table>
    </div>
  );
}
