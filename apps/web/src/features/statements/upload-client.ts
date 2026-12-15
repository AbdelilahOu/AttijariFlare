import { ENV } from "~/env.public";

export const SERVER_URL = ENV.VITE_SERVER_URL.replace(/\/$/, "");
export const MAX_BYTES = 10 * 1024 * 1024;
export const POLL_MS = 3000;
export const PENDING_STATUSES = new Set(["uploaded", "extracting"]);

export type UploadState = "queued" | "uploading" | "done" | "error";

export type UploadItem = {
  key: string;
  name: string;
  size: number;
  progress: number;
  state: UploadState;
  error?: string;
  statementId?: string;
};

export type UploadResult =
  | { ok: true; id: string }
  | { ok: false; message: string; existingId?: string };

export function uploadStatementFile(
  file: File,
  onProgress: (percent: number) => void,
): Promise<UploadResult> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${SERVER_URL}/api/statements`);
    xhr.withCredentials = true;
    xhr.responseType = "json";
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      const body = xhr.response as { id?: string; message?: string; existingId?: string } | null;
      if (xhr.status >= 200 && xhr.status < 300 && body?.id) {
        resolve({ ok: true, id: body.id });
      } else {
        resolve({
          ok: false,
          message: body?.message ?? `Upload failed (HTTP ${xhr.status}).`,
          existingId: body?.existingId,
        });
      }
    };
    xhr.onerror = () => resolve({ ok: false, message: "Network error during upload." });
    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function statementPdfUrl(id: string): string {
  return `${SERVER_URL}/api/statements/${id}/original`;
}
