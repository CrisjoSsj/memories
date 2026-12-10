"use client";

import { useT } from "@/lib/i18n";
import type { Message } from "@/lib/types";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "?";
}

export function HostMessageList({ messages }: { messages: Message[] }) {
  const { t } = useT();
  if (messages.length === 0) {
    return (
      <p className="rounded-3xl border border-dashed border-ink/20 px-5 py-8 text-center text-base opacity-70">
        {t.host.emptyList}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {[...messages].reverse().map((m) => (
        <li
          key={m.id}
          className="anim-rise flex items-start gap-3 rounded-2xl bg-white p-3 shadow-[0_4px_16px_rgba(0,0,0,0.05)]"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white"
          >
            {initials(m.author_name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline gap-2">
              <span className="truncate font-semibold">{m.author_name}</span>
              {m.photo_path && (
                <span className="shrink-0 text-xs font-medium text-accent">
                  {t.host.plusPhoto}
                </span>
              )}
              {m.video_path && (
                <span className="shrink-0 text-xs font-medium text-accent">
                  {t.host.plusVideo}
                </span>
              )}
            </p>
            <p className="line-clamp-2 text-[15px] leading-snug opacity-75">
              {m.body}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
