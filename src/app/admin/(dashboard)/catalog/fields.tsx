import type { ReactNode } from "react";

/** Plain, server-rendered form fields shared by the catalog edit screens. */

const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted";
const inputCls = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-navy";

function Hint({ children }: { children?: ReactNode }) {
  return children ? <span className="mt-1 block text-xs text-faint">{children}</span> : null;
}

export function Section({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <h2 className="font-display text-lg text-navy">{title}</h2>
      {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

type Common = { name: string; label: string; hint?: ReactNode; wide?: boolean };

export function Text({ name, label, hint, wide, defaultValue, required, readOnly, placeholder }: Common & {
  defaultValue?: string;
  required?: boolean;
  readOnly?: boolean;
  placeholder?: string;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className={labelCls}>{label}</span>
      <input
        name={name}
        defaultValue={defaultValue}
        required={required}
        readOnly={readOnly}
        placeholder={placeholder}
        className={`${inputCls} ${readOnly ? "bg-canvas text-muted" : ""}`}
      />
      <Hint>{hint}</Hint>
    </label>
  );
}

export function Num({ name, label, hint, defaultValue, required }: Common & { defaultValue?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      <input name={name} inputMode="numeric" defaultValue={defaultValue} required={required} className={inputCls} />
      <Hint>{hint}</Hint>
    </label>
  );
}

export function Area({ name, label, hint, defaultValue, rows = 6, mono }: Common & {
  defaultValue?: string;
  rows?: number;
  mono?: boolean;
}) {
  return (
    <label className="block sm:col-span-2">
      <span className={labelCls}>{label}</span>
      <textarea
        name={name}
        defaultValue={defaultValue}
        rows={rows}
        spellCheck={!mono}
        className={`${inputCls} leading-relaxed ${mono ? "font-mono text-xs" : ""}`}
      />
      <Hint>{hint}</Hint>
    </label>
  );
}

export function Select({ name, label, hint, defaultValue, options }: Common & { defaultValue?: string; options: string[] }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      <select name={name} defaultValue={defaultValue} className={inputCls}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <Hint>{hint}</Hint>
    </label>
  );
}

export function Check({ name, label, hint, defaultChecked, value }: Common & { defaultChecked?: boolean; value?: string }) {
  return (
    <label className="flex items-start gap-2.5 text-sm text-navy">
      <input type="checkbox" name={name} value={value ?? "on"} defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4" />
      <span>
        {label}
        <Hint>{hint}</Hint>
      </span>
    </label>
  );
}

/** Position + hidden — the two settings that live on the row, not the record. */
export function Visibility({ sortOrder, hidden, what }: { sortOrder: number; hidden: boolean; what: string }) {
  return (
    <Section title="Listing" hint={`Where the ${what} sits and whether customers can see it.`}>
      <Num name="sortOrder" label="Position" defaultValue={String(sortOrder)} hint="Lower numbers are listed first." />
      <Check
        name="hidden"
        label="Hidden"
        defaultChecked={hidden}
        hint={`Takes the ${what} off the website and the app${what === "boat" ? ", and stops new online bookings" : ""}. Nothing is deleted — untick to bring it back.`}
      />
    </Section>
  );
}
