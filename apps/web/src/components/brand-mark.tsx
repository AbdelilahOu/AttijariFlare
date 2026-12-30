/**
 * AttijariFlare geometric brand mark: a precision 4-point architectural flare
 * with a central diamond aperture, designed for monochrome light/dark rendering.
 */
export default function BrandMark(props: { class?: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 28 28"
      width={props.size ?? 24}
      height={props.size ?? 24}
      fill="none"
      class={props.class}
      aria-hidden="true"
    >
      {/* Primary architectural 4-point flare */}
      <path
        d="M14 2L16.85 11.15L26 14L16.85 16.85L14 26L11.15 16.85L2 14L11.15 11.15L14 2Z"
        fill="currentColor"
      />
      {/* Subtle diagonal precision rays */}
      <path
        d="M6.2 6.2L10.3 10.3M21.8 6.2L17.7 10.3M21.8 21.8L17.7 17.7M6.2 21.8L10.3 17.7"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="square"
        opacity="0.45"
      />
      {/* Central diamond aperture */}
      <path d="M14 11.4L16.6 14L14 16.6L11.4 14L14 11.4Z" fill="var(--paper)" />
    </svg>
  );
}
