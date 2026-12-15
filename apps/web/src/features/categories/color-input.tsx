export function ColorInput(props: {
  value: string;
  onInput: (value: string) => void;
  label?: string;
}) {
  return (
    <span class="relative block h-11 w-full overflow-hidden rounded-control border border-rule-strong bg-paper-raised focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-action">
      <span
        class="absolute inset-1.5 rounded-[0.4rem] transition-colors duration-200"
        style={{ background: props.value }}
        aria-hidden="true"
      />
      <input
        type="color"
        aria-label={props.label}
        class="absolute inset-0 size-full cursor-pointer opacity-0"
        value={props.value}
        onInput={(e) => props.onInput(e.currentTarget.value)}
      />
    </span>
  );
}
