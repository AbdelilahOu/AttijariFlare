import { categoryKinds } from "@attijari-flare/api/enums";
import { useMutation } from "@tanstack/solid-query";
import { Pencil, Trash } from "lucide";
import { createSignal, For, Show } from "solid-js";

import { ConfirmDialog } from "~/components/dialog";
import Icon from "~/components/icon";
import { FieldError, SavedStamp } from "~/components/ui";
import { plural } from "~/lib/format";
import { orpc } from "~/utils/orpc";

import { ColorInput } from "./color-input";
import {
  type Category,
  type CategoryKind,
  DEFAULT_COLOR,
  kindLabel,
  useInvalidateCategories,
} from "./model";

export function CategoryRow(props: {
  category: Category;
  depth: number;
  topLevel: readonly Category[];
}) {
  const invalidate = useInvalidateCategories();
  const [editing, setEditing] = createSignal(false);
  const [confirming, setConfirming] = createSignal(false);
  const [name, setName] = createSignal(props.category.name);
  const [kind, setKind] = createSignal<CategoryKind>(props.category.kind);
  const [color, setColor] = createSignal(props.category.color ?? DEFAULT_COLOR);
  const [parentId, setParentId] = createSignal(props.category.parentId ?? "");
  const [error, setError] = createSignal<string>();
  const [saved, setSaved] = createSignal(false);

  const update = useMutation(() =>
    orpc.categories.update.mutationOptions({
      onSuccess: async () => {
        setError();
        setEditing(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 2600);
        await invalidate();
      },
      onError: (err) => setError(err.message),
    }),
  );
  const remove = useMutation(() =>
    orpc.categories.delete.mutationOptions({
      onSuccess: async () => {
        setError();
        setConfirming(false);
        await invalidate();
      },
      onError: (err) => {
        setConfirming(false);
        setError(err.message);
      },
    }),
  );

  const parentName = () =>
    props.topLevel.find((category) => category.id === props.category.parentId)?.name;
  const deleteMessage = () => {
    const used = props.category.transactions;
    return used
      ? `${plural(used, "transaction")} in "${props.category.name}" will become uncategorized.`
      : `"${props.category.name}" has no transactions.`;
  };

  return (
    <li class={["px-4 py-3", { "bg-paper-sunken/35": props.depth > 0 }]}>
      <Show
        when={editing()}
        fallback={
          <div class={["flex items-center gap-3", { "pl-6 sm:pl-8": props.depth > 0 }]}>
            <span
              class="size-4 shrink-0 rounded-full ring-2 ring-paper-raised outline outline-1 outline-rule-strong transition-colors duration-300"
              style={{ background: props.category.color ?? DEFAULT_COLOR }}
              aria-hidden="true"
            />
            <div class="min-w-0 flex-1">
              <p class="flex flex-wrap items-center gap-2">
                <span class="font-medium break-words" dir="auto">
                  {props.category.name}
                </span>
                <Show when={saved()}>
                  <SavedStamp />
                </Show>
              </p>
              <p class="figures text-xs text-ink-soft">
                {kindLabel(props.category.kind)}
                <Show when={parentName()}>{(parent) => <>{`, in ${parent()}`}</>}</Show>
                {", "}
                {plural(props.category.transactions, "transaction")}
              </p>
            </div>
            <button
              type="button"
              class="btn-ghost min-h-10 px-3"
              aria-label={`Edit ${props.category.name}`}
              onClick={() => setEditing(true)}
            >
              <Icon icon={Pencil} size={16} />
              <span class="hidden sm:inline">Edit</span>
            </button>
            <button
              type="button"
              class="btn-ghost min-h-10 px-3 hover:bg-garnet-tint hover:text-garnet"
              aria-label={`Delete ${props.category.name}`}
              disabled={remove.isPending}
              onClick={() => setConfirming(true)}
            >
              <Icon icon={Trash} size={16} />
              <span class="hidden sm:inline">Delete</span>
            </button>
          </div>
        }
      >
        <form
          class="arrive grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_9rem_11rem_4rem_auto] lg:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            update.mutate({
              id: props.category.id,
              name: name().trim(),
              kind: kind(),
              color: color(),
              parentId: parentId() || null,
            });
          }}
        >
          <label class="block sm:col-span-2 lg:col-span-1">
            <span class="field-label">Name</span>
            <input
              class="field"
              maxlength="60"
              value={name()}
              onInput={(e) => setName(e.currentTarget.value)}
            />
          </label>
          <label class="block">
            <span class="field-label">Kind</span>
            <select
              class="field-select"
              value={kind()}
              onChange={(e) => setKind(e.currentTarget.value as CategoryKind)}
            >
              <For each={[...categoryKinds]}>
                {(value) => <option value={value}>{kindLabel(value)}</option>}
              </For>
            </select>
          </label>
          <label class="block">
            <span class="field-label">Parent</span>
            <select
              class="field-select"
              value={parentId()}
              onChange={(e) => setParentId(e.currentTarget.value)}
            >
              <option value="">No parent</option>
              <For each={props.topLevel.filter((category) => category.id !== props.category.id)}>
                {(category) => <option value={category.id}>{category.name}</option>}
              </For>
            </select>
          </label>
          <label class="block">
            <span class="field-label">Color</span>
            <ColorInput value={color()} onInput={setColor} />
          </label>
          <div class="flex gap-2">
            <button type="button" class="btn-quiet flex-1" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button type="submit" class="btn-primary flex-1" disabled={update.isPending}>
              Save
            </button>
          </div>
        </form>
      </Show>
      <div class={{ "mt-2": !!error() }}>
        <FieldError message={error()} />
      </div>
      <ConfirmDialog
        open={confirming()}
        title={`Delete ${props.category.name}?`}
        message={deleteMessage()}
        confirmLabel={remove.isPending ? "Deleting" : "Delete category"}
        pending={remove.isPending}
        onConfirm={() => remove.mutate({ id: props.category.id })}
        onClose={() => setConfirming(false)}
      />
    </li>
  );
}
