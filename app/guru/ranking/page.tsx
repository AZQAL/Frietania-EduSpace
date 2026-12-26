import { Suspense } from "react";
import { connection } from "next/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { RankingBySubject } from "@/components/guru/ranking/RankingBySubject";
import { RankingByClass } from "@/components/guru/ranking/RankingByClass";
import { RankingTotalBySubject } from "@/components/guru/ranking/RankingTotalBySubject";
import { listClasses } from "@/lib/queries/classes";
import { listSubjects } from "@/lib/queries/subjects";
import { getRankingBySubject, getRankingByClass, getRankingTotalBySubject } from "@/lib/queries/ranking";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
function value(params: Record<string, string | string[] | undefined>, key: string) {
  const result = params[key]; return Array.isArray(result) ? result[0] : result;
}
async function RankingContent({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const tab = value(params, "tab") ?? "subject";
  const [subjects, classRows] = await Promise.all([listSubjects(), listClasses(true)]);
  const classes = classRows.map((item) => item.name);
  const subjectId = value(params, "subject") ?? subjects[0]?.id ?? "";
  const studentClass = value(params, "class") ?? classes[0] ?? "";
  const [subjectRows, classData, totalRows] = await Promise.all([
    subjectId ? getRankingBySubject(subjectId, studentClass || undefined) : Promise.resolve([]),
    studentClass ? getRankingByClass(studentClass) : Promise.resolve({ subjects: [], rows: [] }),
    studentClass ? getRankingTotalBySubject(studentClass) : Promise.resolve([]),
  ]);
  return (
    <section className="mx-auto w-full max-w-7xl space-y-5">
      <h1 className="text-2xl font-semibold text-[#023E8A]">Ranking Siswa</h1>
      <Tabs defaultValue={["subject", "class", "total"].includes(tab) ? tab : "subject"} className="w-full">
        <TabsList variant="line" className="h-12 w-full justify-start overflow-x-auto rounded-none border-b">
          <TabsTrigger value="subject" className="min-h-11 text-[#023E8A] after:bg-[#00B4D8]">Per Mapel</TabsTrigger>
          <TabsTrigger value="class" className="min-h-11 text-[#023E8A] after:bg-[#00B4D8]">Per Kelas</TabsTrigger>
          <TabsTrigger value="total" className="min-h-11 text-[#023E8A] after:bg-[#00B4D8]">Total Per Mapel</TabsTrigger>
        </TabsList>
        <TabsContent value="subject" className="pt-4"><RankingBySubject subjects={subjects} classes={classes} subjectId={subjectId} studentClass={studentClass} rows={subjectRows} /></TabsContent>
        <TabsContent value="class" className="pt-4"><RankingByClass subjects={classData.subjects} classes={classes} studentClass={studentClass} rows={classData.rows} /></TabsContent>
        <TabsContent value="total" className="pt-4"><RankingTotalBySubject classes={classes} studentClass={studentClass} rows={totalRows} /></TabsContent>
      </Tabs>
    </section>
  );
}
export default function RankingPage(props: Props) {
  return <Suspense fallback={<div className="space-y-3"><Skeleton className="h-12 w-full" /><Skeleton className="h-72 w-full" /></div>}>
    <RankingContent searchParams={props.searchParams} />
  </Suspense>;
}
