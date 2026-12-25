"use client";

import { useEffect, useState } from "react";
import { upcomingSailings, type Sailing } from "@/data/sundown";

const fmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" });

/** "Next sailing" pill in the hero. Computed in the browser so it's never stale. */
export function NextSailing() {
  const [next, setNext] = useState<Sailing | null>(null);
  useEffect(() => setNext(upcomingSailings()[0] ?? null), []);

  return (
    <div className="inline-flex min-h-[2.5rem] items-center gap-3 rounded-full border border-white/15 bg-black/25 py-2 pl-3 pr-4 text-xs text-white/85 backdrop-blur-md sm:text-sm">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--sd-coral)] opacity-70" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[color:var(--sd-coral)]" />
      </span>
      {next ? (
        <span>
          Next sailing <strong className="font-semibold text-white">{fmt.format(next.date)}</strong>
          <span className="mx-1.5 opacity-40">·</span>
          {next.theme.name}
          <span className="mx-1.5 hidden opacity-40 sm:inline">·</span>
          <span className="hidden sm:inline">sunset ~{next.sunset}</span>
        </span>
      ) : (
        <span>Sailing every weekend from the Gateway of India</span>
      )}
    </div>
  );
}
