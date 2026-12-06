export function OrbitMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle
        cx="20"
        cy="20"
        r="6.4"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.95"
      />
      <ellipse
        cx="20"
        cy="20"
        rx="15.6"
        ry="6.4"
        transform="rotate(-28 20 20)"
        stroke="currentColor"
        strokeWidth="0.9"
        opacity="0.5"
      />
      <circle cx="32.4" cy="13.4" r="2" fill="currentColor" />
      <circle cx="20" cy="20" r="1.7" fill="currentColor" opacity="0.75" />
    </svg>
  );
}
