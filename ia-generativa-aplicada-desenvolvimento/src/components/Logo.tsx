export function LogoMark({ className = "size-6" }: { className?: string }) {
  // Estrela de 8 pontas no estilo "faísca" (identidade visual do copiloto)
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 1.5c.5 0 .9.35 1 .84l.86 4.64 3.12-3.54a1 1 0 0 1 1.66 1.04l-1.67 4.42 4.47-1.5a1 1 0 0 1 .86 1.79L18.3 11.5l4.05 1.32a1 1 0 0 1-.6 1.9l-4.5-.88 2.43 4.03a1 1 0 0 1-1.48 1.3l-3.6-2.93-.6 4.68a1 1 0 0 1-1.99 0l-.6-4.68-3.6 2.93a1 1 0 0 1-1.48-1.3l2.43-4.03-4.5.88a1 1 0 0 1-.6-1.9L5.7 11.5 1.7 9.29a1 1 0 0 1 .86-1.8l4.47 1.51L5.36 4.58A1 1 0 0 1 7.02 3.54l3.12 3.54L11 2.34c.1-.49.5-.84 1-.84Z"
      />
    </svg>
  );
}
