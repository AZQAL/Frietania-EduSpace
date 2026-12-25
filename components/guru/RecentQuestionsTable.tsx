import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type RecentQuestionItem = {
  id: string;
  questionText: string;
  subjectName: string;
  difficulty: string | null;
  createdAt: string;
};

type RecentQuestionsTableProps = {
  items: RecentQuestionItem[];
};

const difficultyStyle: Record<string, string> = {
  easy: "bg-emerald-50 text-emerald-700",
  medium: "bg-amber-50 text-amber-700",
  hard: "bg-rose-50 text-rose-700",
};

const difficultyLabel: Record<string, string> = {
  easy: "Mudah",
  medium: "Sedang",
  hard: "Sulit",
};

function formatDate(value: string) {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(timestamp);
}

export function RecentQuestionsTable({ items }: RecentQuestionsTableProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-500" role="status">
        Belum ada soal
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-xl border bg-white">
      <Table className="min-w-[640px]">
        <TableHeader className="bg-slate-50">
          <TableRow>
            <TableHead>Mapel</TableHead>
            <TableHead>Potongan soal</TableHead>
            <TableHead>Kesulitan</TableHead>
            <TableHead>Tanggal</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const difficulty = item.difficulty?.toLowerCase() ?? "";
            return (
              <TableRow key={item.id}>
                <TableCell className="font-medium text-[#0F172A]">{item.subjectName}</TableCell>
                <TableCell className="max-w-0">
                  <span className="block max-w-xs truncate" title={item.questionText}>
                    {item.questionText}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge className={difficultyStyle[difficulty] ?? "bg-slate-100 text-slate-600"}>
                    {difficultyLabel[difficulty] ?? item.difficulty ?? "Tidak ditentukan"}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-600">{formatDate(item.createdAt)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
