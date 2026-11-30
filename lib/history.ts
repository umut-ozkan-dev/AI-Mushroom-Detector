import type { HistoryRecord, Match } from "@/lib/types";

const DB_NAME = "mushroom-notes";
const STORE = "identifications";
const MAX_ITEMS = 24;
const MAX_EDGE = 1280;
const JPEG_QUALITY = 0.82;

function friendly(error: unknown, fallback: string): Error {
  if (error instanceof DOMException && error.name === "QuotaExceededError") {
    return new Error(
      "This browser is out of space for saved notes. Remove a few from history and try again.",
    );
  }
  if (error instanceof Error && error.message) return error;
  return new Error(fallback);
}

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("Saving notes needs a browser that can store them locally."),
    );
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(friendly(request.error, "Could not open saved notes."));
  });
}

async function resizeImage(file: Blob): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Could not read that photo. Try a JPEG, PNG, or WebP.");
  }

  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not read that photo. Try a JPEG, PNG, or WebP.");
    }
    ctx.fillStyle = "#f4efe6";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY);
    });
    if (!blob) {
      throw new Error("Could not read that photo. Try a JPEG, PNG, or WebP.");
    }
    return blob;
  } finally {
    bitmap.close();
  }
}

export async function saveIdentification(file: File, match: Match): Promise<HistoryRecord> {
  const image = await resizeImage(file);
  const record: HistoryRecord = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    match,
    image,
  };

  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      store.put(record);
      const allRequest = store.getAll();
      allRequest.onsuccess = () => {
        const all = (allRequest.result as HistoryRecord[]).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        );
        for (const extra of all.slice(MAX_ITEMS)) {
          store.delete(extra.id);
        }
      };
      allRequest.onerror = () =>
        reject(friendly(allRequest.error, "Could not save this note."));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(friendly(tx.error, "Could not save this note."));
      tx.onabort = () => reject(friendly(tx.error, "Could not save this note."));
    });
  } finally {
    db.close();
  }

  return record;
}

export async function listIdentifications(): Promise<HistoryRecord[]> {
  const db = await openDb();
  try {
    const all = await new Promise<HistoryRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).getAll();
      request.onsuccess = () => resolve(request.result as HistoryRecord[]);
      request.onerror = () =>
        reject(friendly(request.error, "Could not open saved notes."));
    });
    return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } finally {
    db.close();
  }
}

export async function getIdentification(id: string): Promise<HistoryRecord | null> {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).get(id);
      request.onsuccess = () =>
        resolve((request.result as HistoryRecord | undefined) ?? null);
      request.onerror = () =>
        reject(friendly(request.error, "Could not open that note."));
    });
  } finally {
    db.close();
  }
}

export async function deleteIdentification(id: string): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const request = tx.objectStore(STORE).delete(id);
      request.onerror = () =>
        reject(friendly(request.error, "Could not remove that note."));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(friendly(tx.error, "Could not remove that note."));
      tx.onabort = () => reject(friendly(tx.error, "Could not remove that note."));
    });
  } finally {
    db.close();
  }
}
