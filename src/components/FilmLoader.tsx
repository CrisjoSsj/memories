import { BrandMark } from "./BrandMark";

// A cinema "leader" countdown: dark screen, sweeping ring and the flickering brand flame.
export function FilmLoader({ label }: { label?: string }) {
  return (
    <main
      role="status"
      aria-live="polite"
      className="grain relative flex min-h-dvh flex-1 items-center justify-center overflow-hidden bg-[#14110D] text-[#F3E3C3]"
    >
      <div className="flex flex-col items-center gap-6">
        <div className="relative grid size-36 place-items-center">
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="absolute inset-0 size-full"
          >
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="1.5"
            />
            <circle
              cx="50"
              cy="50"
              r="34"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
            <line
              x1="50"
              y1="2"
              x2="50"
              y2="98"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
            <line
              x1="2"
              y1="50"
              x2="98"
              y2="50"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
            <path
              className="leader-sweep"
              d="M50 50 L50 4 A46 46 0 0 1 96 50 Z"
              fill="currentColor"
              fillOpacity="0.1"
            />
          </svg>
          <BrandMark size={52} className="leader-flicker relative" />
        </div>
        {label && (
          <p className="font-serif text-2xl italic text-[#F3E3C3]/85">
            {label}
          </p>
        )}
        {!label && <span className="sr-only">Loading</span>}
      </div>
    </main>
  );
}
