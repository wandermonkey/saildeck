"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { SaveResult } from "./actions";

/**
 * Submits through a transition rather than a form `action`, because React
 * resets an action form's fields after every submit — a validation error
 * would otherwise wipe everything the admin just typed.
 */
export function CatalogForm({
  action,
  mode,
  basePath,
  children,
}: {
  action: (fd: FormData) => Promise<SaveResult>;
  mode: "create" | "edit";
  /** e.g. /admin/catalog/yachts — a created item opens at basePath/slug. */
  basePath: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  return (
    <form
      onChange={() => {
        setDirty(true);
        setSaved(false);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        fd.set("_mode", mode);
        setError(null);
        start(async () => {
          const res = await action(fd);
          if (res.error) {
            setError(res.error);
            return;
          }
          setDirty(false);
          if (mode === "create" && res.slug) {
            router.replace(`${basePath}/${res.slug}?created=1`);
          } else {
            setSaved(true);
            router.refresh();
          }
        });
      }}
      className="space-y-6"
    >
      {children}

      <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-3 border-t border-line bg-white/95 px-5 py-3 backdrop-blur">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-crimson px-6 py-2.5 text-sm font-semibold text-white hover:bg-crimson-dark disabled:opacity-60"
        >
          {pending ? "Saving…" : mode === "create" ? "Create" : "Save changes"}
        </button>
        {error && (
          <p role="alert" className="rounded-lg bg-crimson-soft px-3 py-2 text-sm text-crimson">
            {error}
          </p>
        )}
        {saved && !error && <p className="text-sm text-emerald-700">Saved. It is live on the website now.</p>}
        {dirty && !pending && !error && <p className="text-sm text-muted">Unsaved changes</p>}
      </div>
    </form>
  );
}
