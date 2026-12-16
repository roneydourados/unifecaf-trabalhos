/** Marca da Galecode (arco verde + monograma), usada pelo GaleAI */
export function LogoMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <path
        d="M 50,14 A 36,36 0 1,0 83.5,35"
        stroke="#00c86e"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      <text
        x="50"
        y="58"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="700"
        fontSize="32"
        fill="#00c86e"
        textAnchor="middle"
        letterSpacing="-1"
      >
        GC
      </text>
    </svg>
  );
}

export function Wordmark({ className = "text-xl" }: { className?: string }) {
  return (
    <span className={`font-sans font-extrabold tracking-tight text-fg ${className}`}>
      Gale<span className="text-accent">AI</span>
    </span>
  );
}
