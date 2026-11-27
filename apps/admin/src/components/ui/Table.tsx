import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Column<T> { key: string; header: string; render?: (row: T) => ReactNode; className?: string; }
interface TableProps<T> { columns: Column<T>[]; data: T[]; keyExtractor: (row: T) => string; emptyMessage?: string; className?: string; }

export function Table<T>({ columns, data, keyExtractor, emptyMessage = "No data", className }: TableProps<T>) {
  return (
    <div className={cn("overflow-x-auto rounded-xl border border-surface-border", className)}>
      <table className="w-full text-sm">
        <thead className="bg-surface-raised border-b border-surface-border">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={cn("px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider", c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-border">
          {data.length === 0 ? (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-slate-600">{emptyMessage}</td></tr>
          ) : data.map((row) => (
            <tr key={keyExtractor(row)} className="hover:bg-surface-raised/50 transition-colors">
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-3 text-slate-300">
                  {c.render ? c.render(row) : String((row as any)[c.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
