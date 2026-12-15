import type { StatementSummary } from "@attijari-flare/api/modules/statements/statements.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/solid-query";
import { createSignal, createStore, Show } from "solid-js";

import { ConfirmDialog } from "~/components/dialog";
import Seo from "~/components/seo";
import { ErrorNotice, PageHeader, RequireSession } from "~/components/ui";
import { plural } from "~/lib/format";
import { orpc } from "~/utils/orpc";

import { ConsentNotice } from "./consent-notice";
import { StatementList } from "./statement-list";
import {
  formatFileSize,
  MAX_BYTES,
  PENDING_STATUSES,
  POLL_MS,
  type UploadItem,
  uploadStatementFile,
} from "./upload-client";
import { UploadDropzone, UploadQueueList } from "./upload-dropzone";

export default function UploadPage() {
  return (
    <>
      <Seo title="Statements - AttijariFlare" path="/upload" noindex />
      <RequireSession>
        <StatementsWorkspace />
      </RequireSession>
    </>
  );
}

function StatementsWorkspace() {
  const queryClient = useQueryClient();
  const [uploads, setUploads] = createStore<{ items: UploadItem[] }>({ items: [] });

  // Upload consent: the server refuses uploads until the current notice is accepted.
  const privacy = useQuery(() => orpc.account.privacy.queryOptions());
  const acceptPrivacy = useMutation(() =>
    orpc.account.acceptPrivacy.mutationOptions({
      onSuccess: (status) => queryClient.setQueryData(orpc.account.privacy.queryKey(), status),
    }),
  );
  const consented = () => privacy.data?.accepted === true;
  let nextKey = 0;

  const statements = useQuery(() =>
    orpc.statements.list.queryOptions({
      refetchInterval: (query) =>
        query.state.data?.some((statement) => PENDING_STATUSES.has(statement.status))
          ? POLL_MS
          : false,
    }),
  );

  const refreshStatements = () =>
    queryClient.invalidateQueries({ queryKey: orpc.statements.list.key() });

  const [pendingDelete, setPendingDelete] = createSignal<StatementSummary | null>(null);
  const remove = useMutation(() =>
    orpc.statements.delete.mutationOptions({
      onSuccess: () => refreshStatements(),
      onSettled: () => setPendingDelete(null),
    }),
  );

  const statementById = (id: string | undefined) =>
    id ? statements.data?.find((statement) => statement.id === id) : undefined;

  const updateItem = (key: string, patch: Partial<UploadItem>) =>
    setUploads((draft) => {
      const item = draft.items.find((candidate) => candidate.key === key);
      if (item) Object.assign(item, patch);
    });

  async function startUploads(files: File[]) {
    const queued = files.map((file) => {
      const item: UploadItem = {
        key: `upload-${nextKey++}`,
        name: file.name,
        size: file.size,
        progress: 0,
        state: "queued",
      };
      if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
        item.state = "error";
        item.error = "Not a PDF file.";
      } else if (file.size > MAX_BYTES) {
        item.state = "error";
        item.error = `Larger than ${formatFileSize(MAX_BYTES)}.`;
      }
      return { file, item };
    });
    setUploads((draft) => {
      draft.items.unshift(...queued.map(({ item }) => item));
    });

    // Upload one file at a time so each request stays small and progress is easy to follow.
    for (const { file, item } of queued) {
      if (item.state === "error") continue;
      updateItem(item.key, { state: "uploading" });
      const result = await uploadStatementFile(file, (progress) =>
        updateItem(item.key, { progress }),
      );
      if (result.ok) {
        updateItem(item.key, { state: "done", progress: 100, statementId: result.id });
      } else {
        updateItem(item.key, {
          state: "error",
          error: result.message,
          statementId: result.existingId,
        });
      }
      await refreshStatements();
    }
  }

  function onFiles(list: FileList | null | undefined) {
    if (list && list.length > 0) void startUploads(Array.from(list));
  }

  function confirmDelete() {
    const statement = pendingDelete();
    if (!statement) return;
    remove.mutate({ id: statement.id });
  }

  return (
    <div class="space-y-10">
      <PageHeader
        title="Statements"
        description="Upload your monthly Attijari PDF statements. Transactions are extracted and categorized in the background."
      />

      <section aria-labelledby="upload-title" class="-mt-4 space-y-4">
        <h2 id="upload-title" class="sr-only">
          Upload statements
        </h2>
        <Show when={privacy.isError}>
          <ErrorNotice
            title="Could not load your privacy settings"
            message={privacy.error?.message}
          />
        </Show>
        <Show when={privacy.data && !consented()}>
          <ConsentNotice
            pending={acceptPrivacy.isPending}
            error={acceptPrivacy.error?.message}
            onAccept={() => acceptPrivacy.mutate({})}
          />
        </Show>
        <Show when={consented()}>
          <UploadDropzone onFiles={onFiles} />
        </Show>
        <UploadQueueList items={uploads.items} statementById={statementById} />
      </section>

      <StatementList
        statements={statements.data}
        isPending={statements.isPending}
        loadError={statements.isError ? statements.error?.message : undefined}
        deleteError={remove.isError ? remove.error?.message : undefined}
        deletePending={remove.isPending}
        onRequestDelete={setPendingDelete}
      />

      <ConfirmDialog
        open={pendingDelete() !== null}
        title="Delete this statement?"
        message={
          pendingDelete()
            ? `"${pendingDelete()?.fileName}" and its ${plural(pendingDelete()?.transactionCount ?? 0, "transaction")} will be deleted. This cannot be undone.`
            : ""
        }
        confirmLabel={remove.isPending ? "Deleting" : "Delete statement"}
        pending={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
