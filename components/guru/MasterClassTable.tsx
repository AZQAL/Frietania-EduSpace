"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Class } from "@/lib/types";

type Props = { items: Class[]; onEdit: (item: Class) => void; onDelete: (item: Class) => void };
export function MasterClassTable({ items, onEdit, onDelete }: Props) {
  if (!items.length) return <p className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Belum ada kelas.</p>;
  return <><div className="hidden rounded-xl border bg-white md:block"><Table><TableHeader className="bg-[#F8FAFC]"><TableRow><TableHead>Nama</TableHead><TableHead>Aktif</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader>
    <TableBody>{items.map((item) => <TableRow key={item.id}><TableCell className="font-medium">Kelas {item.name}</TableCell><TableCell><Badge variant={item.is_active ? "default" : "secondary"}>{item.is_active ? "Aktif" : "Nonaktif"}</Badge></TableCell>
      <TableCell className="space-x-2"><Button size="sm" variant="outline" onClick={() => onEdit(item)}>Edit</Button><Button size="sm" variant="destructive" onClick={() => onDelete(item)}>Hapus</Button></TableCell></TableRow>)}</TableBody></Table></div>
    <div className="space-y-3 md:hidden">{items.map((item) => <article key={item.id} className="flex items-center justify-between gap-3 rounded-xl border bg-white p-4"><div><p className="font-medium">Kelas {item.name}</p><Badge className="mt-2" variant={item.is_active ? "default" : "secondary"}>{item.is_active ? "Aktif" : "Nonaktif"}</Badge></div>
      <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => onEdit(item)}>Edit</Button><Button size="sm" variant="destructive" onClick={() => onDelete(item)}>Hapus</Button></div></article>)}</div></>;
}
