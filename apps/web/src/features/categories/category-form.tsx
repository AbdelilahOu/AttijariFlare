import { categoryKinds } from "@attijari-flare/api/enums";
import { useMutation } from "@tanstack/solid-query";
import { Plus } from "lucide";
import { createSignal, For, Show } from "solid-js";

import Icon from "~/components/icon";
import { FieldError, SavedStamp } from "~/components/ui";
import { orpc } from "~/utils/orpc";

import { ColorInput } from "./color-input";
import {
  type Category,
  type CategoryKind,
  DEFAULT_COLOR,
  kindLabel,
  useInvalidateCategories,
} from "./model";

export function AddCategoryForm(props: { topLevel: readonly Category[] }) {
  const invalidate = useInvalidateCategories();
  const [name, setName] = createSignal("");
  const [kind, setKind] = createSignal<CategoryKind>("expense");
  const [color, setColor] = createSignal(DEFAULT_COLOR);
  const [parentId, setParentId] = createSignal("");
  const [error, setError] = createSignal<string>();
  const [added, setAdded] = createSignal<string>();

  const create = useMutation(() =>
    orpc.categories.create.mutationOptions({
      onSuccess: async (_result, variables) => {
        setError();
        setAdded(variables.name);
        setTimeout(() => setAdded(), 2600);
        setName("");
        setParentId("");
        await invalidate();
      },
      onError: (err) => setError(err.message),
    }),
  );

  return (
    <form
      class="panel p-4 sm:p-5"
      aria-labelledby="add-category-title"
      onSubmit={(event) => {
        event.preventDefault();
        if (!name().trim()) {
          setError("Enter a name");
          return;
        }
        create.mutate({
          name: name().trim(),
          kind: kind(),
          color: color(),
          parentId: parentId() || null,
        });
      }}
    >
      <h2 id="add-category-title" class="mb-4 text-lg font-semibold">
        Add a category
      </h2>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_10rem_12rem_4.5rem_auto] lg:items-end">
        <label class="block sm:col-span-2 lg:col-span-1">
          <span class="field-label">Name</span>
          <input
            class="field"
            maxlength="60"
            placeholder="Groceries"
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
            <option value="">None</option>
            <For each={props.topLevel}>
              {(category) => <option value={category.id}>{category.name}</option>}
            </For>
          </select>
        </label>
        <label class="block">
          <span class="field-label">Color</span>
          <ColorInput value={color()} onInput={setColor} />
        </label>
        <button type="submit" class="btn-primary" disabled={create.isPending}>
          <Icon icon={Plus} size={18} />
          Add category
        </button>
      </div>
      <div class="mt-3 flex min-h-6 items-center">
        <FieldError message={error()} />
        <Show when={added()}>{(value) => <SavedStamp label={`Added ${value()}`} />}</Show>
      </div>
    </form>
  );
}
