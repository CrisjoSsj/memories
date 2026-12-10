import type { ReactNode } from "react";

export function Centered({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-paper px-5 py-16 text-ink">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <h1 className="font-serif text-4xl">{title}</h1>
        {children}
      </div>
    </main>
  );
}
