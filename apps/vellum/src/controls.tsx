export function Arrow({ angle = -45 }: { angle?: number }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      aria-hidden
      style={{ transform: "rotate(" + angle + "deg)" }}
    >
      <path
        d="M2 12h19m-8-8 8 8-8 8"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="none"
      />
    </svg>
  );
}
