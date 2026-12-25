import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  result: {
    summary: { total_parsed: number; total_inserted: number; total_error: number };
    errors: { no: number; message: string }[];
  };
};

export function ImportResultSummary({ result }: Props) {
  const { summary, errors } = result;
  return <Card aria-live="polite" className="gap-0 py-0">
    <CardHeader className="pb-2"><CardTitle>Hasil impor</CardTitle></CardHeader>
    <CardContent className="space-y-3 pb-4">
      <div className="flex flex-wrap gap-2 text-sm">
        <span>Total parsed <Badge variant="secondary">{summary.total_parsed}</Badge></span>
        <span>Total inserted <Badge>{summary.total_inserted}</Badge></span>
        <span>Total error <Badge variant={summary.total_error ? "destructive" : "secondary"}>{summary.total_error}</Badge></span>
      </div>
      {errors.length > 0 ? <ul className="max-h-32 space-y-2 overflow-y-auto text-sm">
        {errors.map((error, index) => <li key={`${error.no}-${index}`} className="flex items-start gap-2">
          <Badge variant="destructive">No. {error.no}</Badge><span>{error.message}</span>
        </li>)}
      </ul> : summary.total_error === 0 && <p className="text-sm font-medium text-emerald-700">Semua soal berhasil diimpor.</p>}
    </CardContent>
  </Card>;
}
