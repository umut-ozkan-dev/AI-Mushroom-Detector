"use client";

import { useEffect, useState } from "react";
import { HistoryGrid } from "@/components/HistoryGrid";
import { listIdentifications } from "@/lib/history";
import type { HistoryRecord } from "@/lib/types";

export default function HistoryPage() {
  const [records, setRecords] = useState<HistoryRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const all = await listIdentifications();
        if (!cancelled) setRecords(all);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load notes.");
          setRecords([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-[920px] flex-1 px-4 py-8 sm:px-6">
      <h1 className="text-[28px] font-semibold tracking-tight text-ink">
        History
      </h1>
      <p className="mt-2 text-[15px] text-muted">Saved in this browser.</p>
      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-6">
        {records === null ? (
          <p className="text-[15px] text-muted" role="status">
            Loading saved notes…
          </p>
        ) : (
          <HistoryGrid records={records} />
        )}
      </div>
    </main>
  );
}