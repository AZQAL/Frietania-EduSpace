import { Suspense } from "react";
import { connection } from "next/server";
import { StudentManager } from "@/components/guru/StudentManager";
import { listStudents } from "@/lib/queries/students";
import { listClasses } from "@/lib/queries/classes";
import {
  createStudentAction,
  deleteStudentAction,
  updateStudentAction,
} from "./actions";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const PAGE_SIZES = [10, 25, 50] as const;

async function StudentClassContent({ searchParams }: PageProps) {
  await connection();
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search : "";
  const classFilter = typeof params.classFilter === "string" ? params.classFilter : "";
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const pageSize = PAGE_SIZES.find((size) => String(size) === params.pageSize) ?? 10;
  const [{ data: initialStudents, total }, classes] = await Promise.all([
    listStudents({ search, classFilter, page, pageSize }),
    listClasses(true).then((items) => items.map((item) => item.name)),
  ]);
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, lastPage);
  const students = currentPage === page
    ? initialStudents
    : (await listStudents({ search, classFilter, page: currentPage, pageSize })).data;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <StudentManager
        students={students}
        total={total}
        page={currentPage}
        pageSize={pageSize}
        search={search}
        classFilter={classFilter}
        classes={classes}
        createAction={createStudentAction}
        updateAction={updateStudentAction}
        deleteAction={deleteStudentAction}
      />
    </main>
  );
}

export default function StudentClassPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-sm text-slate-500">Memuat data siswa...</p>
        </main>
      }
    >
      <StudentClassContent searchParams={props.searchParams} />
    </Suspense>
  );
}
