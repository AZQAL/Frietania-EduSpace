"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Props = { value: string; classes: string[]; onChange: (value: string) => void; onCreate: (name: string) => Promise<void>; error?: string };

export function TryoutClassField({ value, classes, onChange, onCreate, error }: Props) {
  const [adding, setAdding] = useState(false);
  const [custom, setCustom] = useState("");
  const options = [...new Set([...classes, ...(value ? [value] : [])])].filter(Boolean).sort();
  return (
    <div className="space-y-2">
      <Label htmlFor="tryout-class">Kelas</Label>
      {adding ? (
        <div className="flex gap-2">
          <Input aria-label="Kelas baru" placeholder="Contoh: 8" value={custom}
            onChange={(event) => setCustom(event.target.value)} />
          <button type="button" className="h-10 rounded-lg border px-3 text-sm"
            onClick={async () => { const next = custom.trim(); if (next) { await onCreate(next); onChange(next); setAdding(false); setCustom(""); } }}>Simpan</button>
        </div>
      ) : (
        <Select value={value || "all"} onValueChange={(next) => {
          if (next === "__new__") setAdding(true); else onChange(next === "all" ? "" : next ?? "");
        }}>
          <SelectTrigger id="tryout-class" className="h-10 w-full"><SelectValue placeholder="Semua kelas" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua kelas</SelectItem>
            {options.map((item) => <SelectItem key={item} value={item}>Kelas {item}</SelectItem>)}
            <SelectItem value="__new__">+ Tambah kelas baru...</SelectItem>
          </SelectContent>
        </Select>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
