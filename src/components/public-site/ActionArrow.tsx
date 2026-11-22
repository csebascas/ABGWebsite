export function ActionArrow() {
  return (
    <span className="bp-c" aria-hidden="true">
      {[0, 1].map((i) => (
        <svg key={i} viewBox="0 0 16 16">
          <path
            d="M2.5 8h10.5M9 4l4 4-4 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}
