import { useNavigate } from "@solidjs/router";
import { CircleUser, LogOut, UserX } from "lucide";
import { createSignal, createUniqueId, Show } from "solid-js";

import Icon from "~/components/icon";
import DeleteAccountDialog from "~/features/privacy/delete-account-dialog";
import { authClient, useSession } from "~/lib/auth-client";

import { ThemePicker } from "./theme-controls";

export function AccountMenu(props: { placement: "rail" | "bar" }) {
  const navigate = useNavigate();
  const session = useSession();
  const menuId = createUniqueId();
  const [deleting, setDeleting] = createSignal(false);
  let menu: HTMLDivElement | undefined;

  const signOut = () => {
    menu?.hidePopover();
    authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          navigate("/", { replace: true });
        },
      },
    });
  };

  return (
    <>
      <Show
        when={!session().isPending}
        fallback={
          <div
            class={[
              "h-11 rounded-control motion-safe:animate-pulse",
              props.placement === "rail" ? "bg-sidebar-active" : "w-11 bg-paper-sunken",
            ]}
          />
        }
      >
        <Show
          when={session().data}
          fallback={
            <a
              href="/login"
              class={props.placement === "rail" ? "btn-primary w-full" : "btn-quiet"}
            >
              Sign in
            </a>
          }
        >
          {(data) => (
            <button
              type="button"
              popovertarget={menuId}
              aria-label={props.placement === "bar" ? `Account, ${data().user.name}` : undefined}
              class={
                props.placement === "rail"
                  ? "flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-sidebar-ink-soft transition-colors hover:bg-sidebar-active hover:text-sidebar-ink"
                  : "btn-icon btn-ghost -mr-2"
              }
            >
              <Icon icon={CircleUser} size={props.placement === "rail" ? 20 : 24} />
              <Show when={props.placement === "rail"}>
                <span class="min-w-0 flex-1 truncate text-sm">{data().user.name}</span>
              </Show>
            </button>
          )}
        </Show>
      </Show>

      <div
        ref={(element) => {
          menu = element;
        }}
        id={menuId}
        popover="auto"
        class={[
          "popover-menu m-0 w-64 rounded-panel border border-rule bg-paper-raised p-3 text-ink shadow-overlay",
          props.placement === "rail"
            ? "fixed inset-auto bottom-[4.75rem] left-3"
            : "fixed inset-auto top-[3.5rem] right-3",
        ]}
      >
        <Show when={session().data}>
          {(data) => (
            <div class="mb-3 border-b border-rule px-1 pb-3">
              <p class="truncate font-medium">{data().user.name}</p>
              <p class="truncate text-sm text-ink-soft">{data().user.email}</p>
            </div>
          )}
        </Show>
        <ThemePicker />
        <button type="button" class="btn-ghost mt-3 w-full justify-start" onClick={signOut}>
          <Icon icon={LogOut} size={18} />
          Sign out
        </button>
        <a
          href="/privacy"
          class="btn-ghost w-full justify-start"
          onClick={() => menu?.hidePopover()}
        >
          Privacy
        </a>
        <button
          type="button"
          class="btn-ghost w-full justify-start hover:bg-garnet-tint hover:text-garnet"
          onClick={() => {
            menu?.hidePopover();
            setDeleting(true);
          }}
        >
          <Icon icon={UserX} size={18} />
          Delete my account
        </button>
      </div>
      <DeleteAccountDialog open={deleting()} onClose={() => setDeleting(false)} />
    </>
  );
}
