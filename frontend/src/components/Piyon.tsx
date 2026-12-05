// Piyon öğrencinin seçtiği renkte; tükenmez mavisi kontürle deftere çizilmiş gibi.
export function Piyon({ renk, className = "" }: { renk: string; className?: string }) {
  return (
    <svg viewBox="0 0 40 56" className={className} aria-hidden="true">
      <g fill={renk} stroke="var(--color-yesil-koyu)" strokeWidth="1.5" strokeLinejoin="round">
        <circle cx="20" cy="11" r="8" />
        <path d="M13 21h14l-2.5 4.5C29 31 31 39 31 45H9c0-6 2-14 6.5-19.5z" />
        <rect x="5" y="45" width="30" height="9" rx="3" />
      </g>
    </svg>
  );
}
