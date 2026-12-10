// Small accent numeral that turns the form into three clear steps.
export function CreateStep({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="mr-2 inline-grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-white tabular-nums"
    >
      {n}
    </span>
  );
}
