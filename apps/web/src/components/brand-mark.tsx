/**
 * AttijariFlare geometric brand mark: a hollow curved 4-point flare matching
 * the official app icon and OpenGraph mark, rendered via evenodd cutout so the
 * center aperture stays transparent on any surface.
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
      <path
        fill="currentColor"
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M14 2Q15.4 12.6 26 14Q15.4 15.4 14 26Q12.6 15.4 2 14Q12.6 12.6 14 2ZM14 8.4Q14.5 13.5 19.6 14Q14.5 14.5 14 19.6Q13.5 14.5 8.4 14Q13.5 13.5 14 8.4Z"
      />
    </svg>
  );
}
