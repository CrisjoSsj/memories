// A film frame holding a single candle flame: one shared film, lit for one person.
const ACCENT = "#D9472B";

type MarkProps = { size?: number; className?: string; title?: string };

export function BrandMark({ size = 32, className, title }: MarkProps) {
  const isDecorative = !title;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      role={isDecorative ? undefined : "img"}
      aria-hidden={isDecorative ? true : undefined}
    >
      {title && <title>{title}</title>}
      <rect
        x="3.5"
        y="7"
        width="25"
        height="18"
        rx="4.5"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <rect
        x="8"
        y="2.5"
        width="4"
        height="2.5"
        rx="1.25"
        fill="currentColor"
      />
      <rect
        x="20"
        y="2.5"
        width="4"
        height="2.5"
        rx="1.25"
        fill="currentColor"
      />
      <rect x="8" y="27" width="4" height="2.5" rx="1.25" fill="currentColor" />
      <rect
        x="20"
        y="27"
        width="4"
        height="2.5"
        rx="1.25"
        fill="currentColor"
      />
      <path
        d="M16 9.5c2.8 3.3 4.2 5.5 4.2 7.6a4.2 4.2 0 0 1-8.4 0c0-2.1 1.4-4.3 4.2-7.6z"
        fill={ACCENT}
      />
    </svg>
  );
}

type LockupProps = { size?: number; className?: string; isItalic?: boolean };

export function BrandLockup({
  size = 28,
  className = "",
  isItalic = true,
}: LockupProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <BrandMark size={size} />
      <span
        className={`font-serif leading-none ${isItalic ? "italic" : ""}`}
        style={{ fontSize: size * 0.86 }}
      >
        Memories
      </span>
    </span>
  );
}
