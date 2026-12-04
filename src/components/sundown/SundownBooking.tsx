"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  SUNDOWN,
  tiers,
  addOns,
  upcomingSailings,
  priceOn,
  type Sailing,
} from "@/data/sundown";
import { whatsappLink, inr } from "@/lib/site";
import { WhatsAppIcon, ChevronLeft, ChevronRight, CheckIcon } from "@/components/icons";

const dayFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short" });
const numFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric" });
const monFmt = new Intl.DateTimeFormat("en-IN", { month: "short" });
const longFmt = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" });

/**
 * The booking console. Builds the date list in the browser (so it always
 * starts from today), prices the basket live, and hands off to WhatsApp with
 * a fully-written reservation message — the same booking channel the Events
 * page uses, so nothing new needs wiring on the back end.
 */
export function SundownBooking() {
  const [sailings, setSailings] = useState<Sailing[] | null>(null);
  const [iso, setIso] = useState<string>("");
  const [qty, setQty] = useState<Record<string, number>>({ deck: 2 });
  const [extras, setExtras] = useState<Record<string, boolean>>({});
  const [name, setName] = useState("");
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = upcomingSailings();
    setSailings(list);
    if (list.length) setIso(list[0].iso);

    /* "Book this night" links on the special-day cards point at #book-YYYY-MM-DD:
       pick that date, bring the booking console into view and the chip into the strip. */
    const fromHash = () => {
      const m = window.location.hash.match(/^#book-(\d{4}-\d{2}-\d{2})$/);
      if (!m || !list.some((s) => s.iso === m[1])) return;
      setIso(m[1]);
      requestAnimationFrame(() => {
        const el = strip.current;
        if (!el) return;
        // Bring the date row to the middle of the screen, then centre the chip within the row.
        const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3;
        window.scrollTo({ top, behavior: "smooth" });
        const chip = el.querySelector<HTMLElement>(`[data-iso="${m[1]}"]`);
        if (chip) el.scrollTo({ left: chip.offsetLeft - el.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
      });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const sailing = sailings?.find((s) => s.iso === iso);
  const peak = sailing?.peak ?? false;

  const seats = tiers.reduce((n, t) => n + (qty[t.id] ?? 0) * t.seats, 0);
  const ticketTotal = tiers.reduce((n, t) => n + (qty[t.id] ?? 0) * priceOn(t.price, peak), 0);
  const extrasTotal = addOns.reduce((n, a) => n + (extras[a.id] ? a.price : 0), 0);
  const subtotal = ticketTotal + extrasTotal;
  const gst = Math.round(subtotal * SUNDOWN.gst);
  const total = subtotal + gst;

  const change = (id: string, delta: number) => {
    const tier = tiers.find((t) => t.id === id)!;
    setQty((q) => {
      const current = q[id] ?? 0;
      const next = Math.max(0, current + delta);
      const otherSeats = seats - current * tier.seats;
      if (otherSeats + next * tier.seats > SUNDOWN.capacity) return q;
      if (id === "early" && next > 6) return q;
      return { ...q, [id]: next };
    });
  };

  const scroll = (dir: number) =>
    strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.8, behavior: "smooth" });

  const message = useMemo(() => {
    if (!sailing) return "";
    const lines = [
      `Hi Saildeck! I'd like to reserve the Sundown Society 🌅`,
      ``,
      `📅 ${longFmt.format(sailing.date)} — ${sailing.special ? `${sailing.special.name} (${sailing.theme.name})` : sailing.theme.name}${peak ? " · peak night" : ""}`,
      ...tiers
        .filter((t) => qty[t.id])
        .map((t) => `• ${qty[t.id]} × ${t.name} (${inr(priceOn(t.price, peak))} ${t.unit})`),
      ...addOns.filter((a) => extras[a.id]).map((a) => `• Add-on: ${a.label} (${inr(a.price)})`),
      ``,
      `👥 ${seats} guest${seats === 1 ? "" : "s"}`,
      `💳 ${inr(subtotal)} + GST = ${inr(total)}`,
      name.trim() ? `🙋 Name: ${name.trim()}` : "",
      ``,
      `Please confirm availability and share payment details.`,
    ];
    return lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n");
  }, [sailing, peak, qty, extras, seats, subtotal, total, name]);

  const ready = !!sailing && seats > 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:gap-8">
      {/* ---------------- Left: choose ---------------- */}
      <div className="space-y-8">
        {/* Step 1 — date */}
        <div>
          <div className="mb-4 flex items-end justify-between gap-4">
            <StepLabel n={1} title="Pick your sunset" />
            <div className="hidden gap-2 sm:flex">
              <button type="button" onClick={() => scroll(-1)} aria-label="Earlier dates" className="sd-icon-btn">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => scroll(1)} aria-label="Later dates" className="sd-icon-btn">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={strip}
            className="no-scrollbar -mx-5 flex snap-x gap-2.5 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0"
            role="radiogroup"
            aria-label="Sailing date"
          >
            {!sailings &&
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-[108px] w-[84px] shrink-0 animate-pulse rounded-2xl bg-white/5" />
              ))}
            {sailings?.length === 0 && (
              <p className="text-sm text-[color:var(--sd-cream)]/70">
                The season has sailed. Message us for the next one.
              </p>
            )}
            {sailings?.map((s, i) => {
              const active = s.iso === iso;
              const newMonth = i > 0 && s.date.getMonth() !== sailings[i - 1].date.getMonth();
              return (
                <div key={s.iso} className="flex shrink-0 items-stretch gap-2.5">
                {newMonth && (
                  <span
                    aria-hidden="true"
                    className="flex w-5 rotate-180 items-center justify-center text-[10px] font-semibold uppercase tracking-[0.3em] text-[color:var(--sd-gold)]/70 [writing-mode:vertical-rl]"
                  >
                    {monFmt.format(s.date)}
                  </span>
                )}
                <button
                  type="button"
                  data-iso={s.iso}
                  role="radio"
                  aria-checked={active}
                  onClick={() => setIso(s.iso)}
                  className={`group relative w-[84px] shrink-0 snap-start overflow-hidden rounded-2xl border px-2 py-3 text-center transition-all duration-300 ${
                    active
                      ? "-translate-y-1 border-transparent text-white shadow-[0_14px_30px_-12px_rgba(255,122,89,0.7)]"
                      : s.special
                        ? "border-[color:var(--sd-gold)]/45 bg-[color:var(--sd-gold)]/[0.07] text-[color:var(--sd-cream)] hover:border-[color:var(--sd-gold)]"
                        : "border-white/10 bg-white/[0.03] text-[color:var(--sd-cream)]/80 hover:border-white/30"
                  }`}
                  style={
                    active
                      ? { backgroundImage: `linear-gradient(160deg, ${s.theme.from}, ${s.theme.to})` }
                      : undefined
                  }
                >
                  <span className="block text-[11px] uppercase tracking-[0.14em] opacity-80">
                    {dayFmt.format(s.date)}
                  </span>
                  <span className="mt-0.5 block font-pop font-extrabold text-3xl leading-none">
                    {numFmt.format(s.date)}
                  </span>
                  <span className="mt-1 block text-[11px] uppercase tracking-[0.14em] opacity-80">
                    {monFmt.format(s.date)}
                  </span>
                  <span
                    className="mx-auto mt-2 block h-1 w-6 rounded-full"
                    style={{ background: active ? "rgba(255,255,255,0.85)" : s.theme.to }}
                  />
                  {s.special ? (
                    <span className="absolute right-1.5 top-1 text-[11px] text-[color:var(--sd-gold)]" title={s.special.name}>
                      ✦
                    </span>
                  ) : (
                    s.peak && (
                      <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[color:var(--sd-gold)]" title="Peak night" />
                    )
                  )}
                </button>
                </div>
              );
            })}
          </div>

          {sailing && (
            <div
              key={sailing.iso}
              className="sd-fade mt-4 flex flex-col gap-4 rounded-2xl border border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between"
              style={{
                backgroundImage: `linear-gradient(110deg, ${sailing.theme.from}55, transparent 70%)`,
              }}
            >
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--sd-gold)]">
                  {longFmt.format(sailing.date)}
                  {peak && " · Peak night"}
                </p>
                <p className="mt-1 font-pop font-extrabold text-2xl text-white">
                  {sailing.special ? (
                    <>
                      <span className="text-[color:var(--sd-gold)]">✦</span> {sailing.special.name}
                    </>
                  ) : (
                    sailing.theme.name
                  )}
                </p>
                <p className="mt-0.5 text-sm text-[color:var(--sd-cream)]/70">
                  {sailing.special ? `${sailing.theme.name} · ${sailing.special.note}` : sailing.theme.genre}
                </p>
              </div>
              <dl className="flex gap-6 text-sm">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--sd-cream)]/50">Board</dt>
                  <dd className="text-white">{sailing.board}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--sd-cream)]/50">Sunset</dt>
                  <dd className="text-white">~{sailing.sunset}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--sd-cream)]/50">Back</dt>
                  <dd className="text-white">{sailing.back}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>

        {/* Step 2 — tickets */}
        <div>
          <StepLabel n={2} title="Choose your seats" />
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {tiers.map((t) => {
              const n = qty[t.id] ?? 0;
              const price = priceOn(t.price, peak);
              return (
                <li
                  key={t.id}
                  className={`relative rounded-2xl border p-4 transition-colors duration-300 ${
                    n ? "border-[color:var(--sd-coral)]/70 bg-[color:var(--sd-coral)]/[0.08]" : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="flex flex-wrap items-center gap-2 font-medium text-white">
                        {t.name}
                        {t.badge && (
                          <span className="rounded-full bg-[color:var(--sd-gold)]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--sd-gold)]">
                            {t.badge}
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-xs text-[color:var(--sd-cream)]/60">{t.blurb}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-3">
                    <p>
                      <span className="font-pop font-extrabold text-2xl text-white">{inr(price)}</span>
                      <span className="ml-1 text-xs text-[color:var(--sd-cream)]/55">{t.unit}</span>
                      {peak && (
                        <span className="block text-[11px] text-[color:var(--sd-cream)]/45 line-through">
                          {inr(t.price)}
                        </span>
                      )}
                    </p>
                    <div className="flex items-center gap-1 rounded-full border border-white/15 p-1">
                      <button
                        type="button"
                        onClick={() => change(t.id, -1)}
                        disabled={!n}
                        aria-label={`Remove one ${t.name}`}
                        className="grid h-8 w-8 place-items-center rounded-full text-lg text-white transition hover:bg-white/10 disabled:opacity-30"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm tabular-nums text-white" aria-live="polite">
                        {n}
                      </span>
                      <button
                        type="button"
                        onClick={() => change(t.id, 1)}
                        aria-label={`Add one ${t.name}`}
                        className="grid h-8 w-8 place-items-center rounded-full text-lg text-white transition hover:bg-white/10"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-[color:var(--sd-cream)]/50">
            {SUNDOWN.capacity} guests per sailing. Special nights (✦) and Christmas–New Year week are priced 30%
            higher. Early Tide availability is confirmed on WhatsApp.
          </p>
        </div>

        {/* Step 3 — extras */}
        <div>
          <StepLabel n={3} title="Make it yours" optional />
          <div className="mt-4 flex flex-wrap gap-2.5">
            {addOns.map((a) => {
              const on = !!extras[a.id];
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setExtras((e) => ({ ...e, [a.id]: !e[a.id] }))}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition ${
                    on
                      ? "border-[color:var(--sd-gold)] bg-[color:var(--sd-gold)]/15 text-white"
                      : "border-white/15 text-[color:var(--sd-cream)]/80 hover:border-white/35"
                  }`}
                >
                  <span
                    className={`grid h-4 w-4 place-items-center rounded-full border ${
                      on ? "border-[color:var(--sd-gold)] bg-[color:var(--sd-gold)] text-[color:var(--sd-night)]" : "border-white/30"
                    }`}
                  >
                    {on && <CheckIcon className="h-3 w-3" />}
                  </span>
                  {a.label}
                  <span className="text-[color:var(--sd-cream)]/50">+{inr(a.price)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---------------- Right: boarding pass ---------------- */}
      <aside className="lg:sticky lg:top-[calc(var(--nav-h)+24px)] lg:self-start">
        <div className="sd-pass relative overflow-hidden rounded-3xl text-[color:var(--sd-night)]">
          <div className="relative px-6 pb-5 pt-6">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em]">
              <span>Boarding pass</span>
              <span>Princess 61</span>
            </div>
            <p className="mt-4 font-pop font-extrabold text-4xl uppercase leading-none tracking-[-0.03em]">Sundown</p>
            <p className="text-xs font-semibold uppercase tracking-[0.4em]">Society</p>

            <div className="mt-5 grid grid-cols-3 gap-3 text-xs">
              <PassField label="Date" value={sailing ? `${numFmt.format(sailing.date)} ${monFmt.format(sailing.date)}` : "—"} />
              <PassField label="Board" value={sailing ? sailing.board.replace(" PM", "") : "—"} />
              <PassField label="Guests" value={String(seats)} />
            </div>
            <p className="mt-3 truncate text-xs opacity-75">{sailing ? sailing.special?.name ?? sailing.theme.name : "Choose a date"} · Gateway of India</p>
          </div>

          {/* perforation */}
          <div className="relative h-6">
            <span className="absolute -left-3 top-0 h-6 w-6 rounded-full bg-[color:var(--sd-night)]" />
            <span className="absolute -right-3 top-0 h-6 w-6 rounded-full bg-[color:var(--sd-night)]" />
            <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-[color:var(--sd-night)]/25" />
          </div>

          <div className="relative space-y-2 px-6 pb-6 pt-3 text-sm">
            {tiers
              .filter((t) => qty[t.id])
              .map((t) => (
                <Row key={t.id} label={`${qty[t.id]} × ${t.name}`} value={inr(qty[t.id] * priceOn(t.price, peak))} />
              ))}
            {addOns
              .filter((a) => extras[a.id])
              .map((a) => (
                <Row key={a.id} label={a.label} value={inr(a.price)} />
              ))}
            {seats === 0 && <p className="text-xs opacity-70">Add at least one seat to continue.</p>}
            <div className="border-t border-[color:var(--sd-night)]/15 pt-2">
              <Row label="GST (18%)" value={inr(gst)} muted />
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em]">Total</span>
                <span className="font-pop font-extrabold text-3xl tabular-nums">{inr(total)}</span>
              </div>
            </div>

            <label className="block pt-2">
              <span className="sr-only">Your name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                autoComplete="name"
                className="w-full rounded-xl border border-[color:var(--sd-night)]/15 bg-white/60 px-3.5 py-2.5 text-sm placeholder:text-[color:var(--sd-night)]/45 focus:border-[color:var(--sd-night)]/40 focus:outline-none"
              />
            </label>

            <a
              href={ready ? whatsappLink(message) : undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!ready}
              data-cta="sundown-reserve"
              onClick={(e) => !ready && e.preventDefault()}
              className={`mt-2 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-white transition-all ${
                ready
                  ? "bg-[color:var(--sd-night)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(18,12,36,0.7)]"
                  : "cursor-not-allowed bg-[color:var(--sd-night)]/40"
              }`}
            >
              <WhatsAppIcon className="h-4 w-4" />
              Reserve on WhatsApp
            </a>
            <p className="text-center text-[11px] opacity-65">
              No payment now. We confirm your seats and send a secure payment link.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

function StepLabel({ n, title, optional }: { n: number; title: string; optional?: boolean }) {
  return (
    <h3 className="flex items-center gap-3 font-[family-name:var(--font-body)] text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--sd-cream)]">
      <span className="grid h-7 w-7 place-items-center rounded-full border border-[color:var(--sd-gold)]/50 font-pop font-extrabold text-sm normal-case tracking-normal text-[color:var(--sd-gold)]">
        {n}
      </span>
      {title}
      {optional && <span className="text-[11px] font-normal normal-case tracking-normal text-[color:var(--sd-cream)]/45">optional</span>}
    </h3>
  );
}

function PassField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] opacity-60">{label}</p>
      <p className="mt-0.5 font-pop font-extrabold text-lg leading-tight">{value}</p>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${muted ? "text-xs opacity-70" : ""}`}>
      <span className="truncate">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
