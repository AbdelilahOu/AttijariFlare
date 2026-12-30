/**
 * AttijariFlare geometric brand mark: a hollow curved 4-point flare matching
 * the official app icon, favicon, and OpenGraph mark, rendered via evenodd
 * cutout so the center aperture stays transparent on any surface.
 */
export default function BrandMark(props: { class?: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 512 512"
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
        d="M256 44C264 182 330 248 468 256C330 264 264 330 256 468C248 330 182 264 44 256C182 248 248 182 256 44ZM256 164C261 220 292 251 348 256C292 261 261 292 256 348C251 292 220 261 164 256C220 251 251 220 256 164Z"
      />
    </svg>
  );
}
