"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { MatchResult, MatchResultWithPhoto } from "@/components/MatchResult";
import { deleteIdentification, getIdentification } from "@/lib/history";
import type { HistoryRecord } from "@/lib/types";

export default function HistoryDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const router = useRouter();

  const [record, setRecord] = useState<HistoryRecord | null | undefined>(() =>
    id ? undefined : null,
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    void (async () => {
      try {
        const found = await getIdentification(id);
        if (!cancelled) setRecord(found);
      } catch {
        if (!cancelled) setRecord(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const imageUrl = useMemo(() => {
    if (!record?.image) return null;
    return URL.createObjectURL(record.image);
  }, [record]);

  useEffect(() => {
    if (!imageUrl) return;
    return () => URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  const formattedDate =
    record && record !== null
      ? new Intl.DateTimeFormat(undefined, {
          dateStyle: "long",
          timeStyle: "short",
        }).format(new Date(record.createdAt))
      : null;

  const handleDelete = async () => {
    if (!record || !id) return;
    setDeleteError(null);
    try {
      await deleteIdentification(id);
      router.push("/history");
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Could not remove note.");
      setConfirmDelete(false);
    }
  };

  if (record === undefined) {
    return (
      <main className="mx-auto w-full max-w-[920px] flex-1 px-4 py-8 sm:px-6">
        <p className="text-[15px] text-muted" role="status">
          Opening note…
        </p>
      </main>
    );
  }

  if (record === null) {
    return (
      <main className="mx-auto w-full max-w-[920px] flex-1 px-4 py-8 sm:px-6">
        <p className="text-[15px] text-muted">
          That note is not in this browser.
        </p>
        <Link
          href="/history"
          className="mt-3 inline-block text-sm font-medium text-forest hover:text-forest-deep"
        >
          History
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[920px] flex-1 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link
          href="/history"
          className="font-medium text-forest hover:text-forest-deep"
        >
          History
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          {formattedDate && (
            <time className="text-muted" dateTime={record.createdAt}>
              {formattedDate}
            </time>
          )}
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="cursor-pointer text-danger hover:underline"
            >
              Remove
            </button>
          ) : (
            <span className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-muted">Remove this note?</span>
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="cursor-pointer text-danger hover:underline"
              >
                Remove
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="cursor-pointer text-forest hover:underline"
              >
                Keep
              </button>
            </span>
          )}
        </div>
      </div>
      {deleteError && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {deleteError}
        </p>
      )}
      <div className="mt-6 rounded-[8px] border border-line bg-surface p-5">
        {imageUrl ? (
          <MatchResultWithPhoto
            imageUrl={imageUrl}
            imageAlt="Saved mushroom photo"
            match={record.match}
            headingLevel="h1"
          />
        ) : (
          <MatchResult match={record.match} headingLevel="h1" />
        )}
      </div>
    </main>
  );
}