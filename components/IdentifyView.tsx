"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MatchResultWithPhoto } from "@/components/MatchResult";
import { UploadPanel } from "@/components/UploadPanel";
import { listIdentifications, saveIdentification } from "@/lib/history";
import { identifyImage } from "@/lib/identify";
import type { HistoryRecord, Match } from "@/lib/types";
import { similarityPercent } from "@/lib/types";

export function IdentifyView() {
  const [file, setFile] = useState<File | null>(null);
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(false);
  const [invalidError, setInvalidError] = useState<string | null>(null);
  const [flowError, setFlowError] = useState<string | null>(null);
  const [recent, setRecent] = useState<HistoryRecord[]>([]);
  const listGeneration = useRef(0);

  const refreshRecent = useCallback(async () => {
    const gen = ++listGeneration.current;
    try {
      const all = await listIdentifications();
      if (gen !== listGeneration.current) return;
      setRecent(all.slice(0, 4));
    } catch {
      if (gen !== listGeneration.current) return;
      setRecent([]);
    }
  }, []);

  useEffect(() => {
    const gen = ++listGeneration.current;
    let cancelled = false;
    void listIdentifications()
      .then((all) => {
        if (cancelled || gen !== listGeneration.current) return;
        setRecent(all.slice(0, 4));
      })
      .catch(() => {
        if (cancelled || gen !== listGeneration.current) return;
        setRecent([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleFileSelect = useCallback((next: File | null) => {
    setFile(next);
    setMatch(null);
    setInvalidError(null);
    setFlowError(null);
  }, []);

  const handleInvalidFile = useCallback(() => {
    setInvalidError("Please choose an image file (JPEG, PNG, or WebP).");
  }, []);

  const handleIdentify = useCallback(async () => {
    if (!file || loading) return;
    setLoading(true);
    setFlowError(null);
    setMatch(null);
    try {
      const result = await identifyImage(file);
      await saveIdentification(file, result);
      setMatch(result);
      await refreshRecent();
    } catch (e) {
      setMatch(null);
      setFlowError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [file, loading, refreshRecent]);

  const hasHistory = recent.length > 0;

  return (
    <main className="mx-auto w-full max-w-[920px] flex-1 px-4 py-8 sm:px-6">
      <h1 className="text-[28px] font-semibold tracking-tight text-ink">
        Identify
      </h1>
      <p className="mt-2 text-[15px] text-muted">
        Upload one photo of a mushroom. You get the closest species and a
        similarity score.
      </p>

      <div
        className="mt-6 rounded-[8px] border border-line bg-surface p-5"
        aria-live="polite"
        aria-busy={loading}
      >
        {match && previewUrl ? (
          <MatchResultWithPhoto
            imageUrl={previewUrl}
            imageAlt="Identified mushroom photo"
            match={match}
            headingLevel="h2"
          />
        ) : (
          <UploadPanel
            file={file}
            previewUrl={previewUrl}
            onFileSelect={handleFileSelect}
            onInvalidFile={handleInvalidFile}
            onIdentify={() => void handleIdentify()}
            identifying={loading}
            error={invalidError}
          />
        )}

        {flowError && match === null && !loading && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {flowError}
          </p>
        )}
      </div>

      {hasHistory && (
        <section className="mt-10">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink">Recent</h2>
            <Link
              href="/history"
              className="text-sm font-medium text-forest hover:text-forest-deep"
            >
              See all
            </Link>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((record) => (
              <RecentNoteCard key={record.id} record={record} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

function RecentNoteCard({ record }: { record: HistoryRecord }) {
  const percent = similarityPercent(record.match.similarity);
  const src = useMemo(
    () => URL.createObjectURL(record.image),
    [record.image],
  );

  useEffect(() => {
    return () => URL.revokeObjectURL(src);
  }, [src]);

  return (
    <li>
      <Link
        href={`/history/${record.id}`}
        className="block overflow-hidden rounded-[8px] border border-line bg-surface transition-colors hover:border-forest/40"
      >
        <div className="aspect-[4/3] bg-well">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="h-full w-full object-cover" />
          ) : null}
        </div>
        <div className="space-y-0.5 px-3 py-3">
          <p className="truncate text-sm font-semibold text-ink">
            {record.match.commonName}
          </p>
          <p className="truncate text-[13px] italic text-muted">
            {record.match.scientificName}
          </p>
          <p className="text-[13px] tabular-nums text-forest">{percent}%</p>
        </div>
      </Link>
    </li>
  );
}