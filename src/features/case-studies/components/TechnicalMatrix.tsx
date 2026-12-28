import React from "react";
import { mono } from "@/config/fonts";

export interface TechnicalMatrixProps {
  title?: string;
  headers: string[];
  rows: (string | React.ReactNode)[][];
  caption?: string;
  className?: string;
}

export const TechnicalMatrix: React.FC<TechnicalMatrixProps> = ({
  title,
  headers,
  rows,
  caption,
  className = "",
}) => {
  return (
    <div
      className={`surface-terminal rounded-lg border border-white/10 overflow-hidden shadow-lg ${className}`}
    >
      {title && (
        <div className="px-4 py-2.5 bg-black/40 border-b border-white/10 flex items-center justify-between">
          <span
            className={`${mono.className} font-mono text-[11px] uppercase tracking-wider text-slate-300 font-semibold`}
          >
            {title}
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            {rows.length} ENTRIES
          </span>
        </div>
      )}

      <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-white/15 scrollbar-track-transparent">
        <table className="w-full text-left border-collapse text-xs font-mono">
          <thead>
            <tr className="border-b border-white/10 bg-black/30 text-slate-300 text-[11px] uppercase tracking-wider">
              {headers.map((h, idx) => (
                <th
                  key={idx}
                  className="py-3 px-4 font-semibold whitespace-nowrap first:pl-5 last:pr-5"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="hover:bg-white/[0.04] transition-colors"
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className="py-3 px-4 text-slate-200 align-top first:pl-5 last:pr-5"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {caption && (
        <div className="px-4 py-2 border-t border-white/10 bg-black/35 text-[11px] text-slate-400">
          {caption}
        </div>
      )}
    </div>
  );
};
