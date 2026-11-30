"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import type { HistoryRecord } from "@/lib/types";
import { similarityPercent } from "@/lib/types";

type HistoryGridProps = {
  records: HistoryRecord[];
};

export function HistoryGrid({ records }: HistoryGridProps) {
  const urls = useMemo(() => {
    const map = new Map<string, string>();
    for (const record of records) {
      map.set(record.id, URL.createObjectURL(record.image));
    }
    return map;
  }, [records]);

  useEffect(() => {
    const created = urls;
    return () => {
      for (const url of created.values()) {
        URL.revokeObjectURL(url);
      }
    };
  }, [urls]);

  if (records.length === 0) {
    return (
      <div className="rounded-[8px] border border-line bg-surface p-6">
        <p className="text-[15px] text-ink">No identifications yet.</p>
        <Link
          href="/"
          className="mt-3 inline-block text-sm font-medium text-forest hover:text-forest-deep"
        >
          Identify a mushroom
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {records.map((record) => {
        const src = urls.get(record.id);
        const percent = similarityPercent(record.match.similarity);
        return (
          <li key={record.id}>
            <Link
              href={`/history/${record.id}`}
              className="block overflow-hidden rounded-[8px] border border-line bg-surface transition-colors hover:border-forest/40"
            >
              <div className="aspect-[4/3] bg-well">
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={src}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="space-y-0.5 px-3 py-3">
                <p className="truncate text-sm font-semibold text-ink">
                  {record.match.commonName}
                </p>
                <p className="truncate text-[13px] italic text-muted">
                  {record.match.scientificName}
                </p>
                <p className="text-[13px] tabular-nums text-forest">
                  {percent}%
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}