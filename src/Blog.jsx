import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LINKS } from "./data";

/* Daily AI: edições geradas todo dia por scripts/daily-news.mjs em public/news. */
const ease = [0.22, 1, 0.36, 1];
const W = "mx-auto max-w-[1440px] px-5 sm:px-[68px]";
const BASE = "/kevin/blog";
const fmt = (d, o = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) => new Date(d + "T12:00:00").toLocaleDateString("en-IE", o);
const SRC = { Anthropic: "#d97757", OpenAI: "#141413", "Google DeepMind": "#4285f4", "Hugging Face": "#e8a500", Paper: "#7c5cff" };
const label = (s) => (s === "Paper" ? "Research" : s);

const Arrow = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg>;

function Source({ i, light = false }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[12.5px] ${light ? "text-white/80" : "text-mute"}`}>
      <span className="size-2 rounded-full" style={{ background: SRC[i.source] ?? "#5e5d59" }} />
      <span className={`font-medium ${light ? "text-white" : "text-ink"}`}>{label(i.source)}</span>
      {i.org && <span>· {i.org}</span>}
      {i.published && <span>· {fmt(i.published, { day: "numeric", month: "short" })}</span>}
    </span>
  );
}

function Img({ i, className = "" }) {
  const [bad, setBad] = useState(!i.image);
  if (bad) {
    const c = i.source === "OpenAI" ? "#a3a39c" : SRC[i.source] ?? "#a3a39c";
    return (
      <div className={`relative flex flex-col justify-between overflow-hidden bg-[#141413] p-6 text-[#faf9f5] sm:p-8 ${className}`}>
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(#faf9f5 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
        <div className="absolute -right-16 -top-16 size-64 rounded-full blur-3xl" style={{ background: c, opacity: 0.45 }} />
        <span className="relative inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/70"><span className="size-2 rounded-full" style={{ background: c }} />{label(i.source)}</span>
        <p className="relative line-clamp-3 max-w-[90%] font-serif text-[clamp(20px,2.4vw,34px)] leading-[1.12]">{i.title}</p>
      </div>
    );
  }
  return <img src={i.image} alt="" loading="lazy" onError={() => setBad(true)} className={`object-cover ${className}`} />;
}

function Links({ i }) {
  return (
    <div className="flex flex-wrap gap-2">
      {i.href && <a href={i.href} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-bg hover:opacity-85">Read the full story →</a>}
      <a href={i.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-4 py-2 text-[13px] hover:border-ink/25">{i.source === "Paper" ? "Paper on arXiv" : "Official source"} <Arrow /></a>
      {i.hf && <a href={i.hf} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-4 py-2 text-[13px] hover:border-ink/25">Discussion <Arrow /></a>}
    </div>
  );
}

function Notes({ i, compact = false }) {
  return (
    <div className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
      <div className="rounded-xl bg-card p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mute">Why it matters</p>
        <p className="mt-1.5 text-[14.5px] leading-relaxed">{i.why}</p>
      </div>
      <div className="rounded-xl border border-clay/30 bg-clay/[0.06] p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-clay">Try this</p>
        <p className="mt-1.5 text-[14.5px] leading-relaxed">{i.idea}</p>
      </div>
    </div>
  );
}

function Lead({ i }) {
  return (
    <motion.article initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.15 }} className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <a href={i.href} className="group block self-start overflow-hidden rounded-2xl border border-line bg-card">
        <Img i={i} className="aspect-[16/10] w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03]" />
      </a>
      <div className="flex flex-col">
        <Source i={i} />
        <h2 className="mt-4 text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] sm:text-[36px]"><a href={i.href} className="hover:underline hover:decoration-clay hover:decoration-2 hover:underline-offset-4">{i.title}</a></h2>
        <p className="mt-4 text-[16.5px] leading-relaxed text-mute">{i.summary}</p>
        <div className="mt-6"><Notes i={i} /></div>
        <div className="mt-6"><Links i={i} /></div>
      </div>
    </motion.article>
  );
}

function Story({ i, n }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.article layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.25 + n * 0.06 }} className="flex flex-col">
      <a href={i.href} className="group block overflow-hidden rounded-2xl border border-line bg-card">
        <Img i={i} className="aspect-[16/10] w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]" />
      </a>
      <div className="mt-5 flex items-center justify-between"><Source i={i} /><span className="font-mono text-[12px] text-mute">{String(n + 2).padStart(2, "0")}</span></div>
      <h3 className="mt-2.5 text-[20px] font-semibold leading-snug tracking-[-0.01em]"><a href={i.href} className="hover:underline hover:decoration-clay hover:decoration-2 hover:underline-offset-4">{i.title}</a></h3>
      <p className="mt-2.5 text-[15px] leading-relaxed text-mute">{i.summary}</p>
      <button onClick={() => setOpen(!open)} className="mt-4 self-start text-[13px] font-medium text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-ink">{open ? "Hide notes" : "Why it matters · Try this"}</button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }} className="overflow-hidden">
            <div className="pt-4"><Notes i={i} compact /></div>
            <div className="pt-4"><Links i={i} /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

function Top() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <div className={`${W} flex h-16 items-center justify-between text-[14px]`}>
        <div className="flex items-center gap-3">
          <a href="/kevin/" className="text-[22px] font-bold tracking-[-0.01em]" aria-label="Portfolio">K{"\\"}</a>
          <span className="text-line">/</span>
          <a href={BASE} className="font-medium">Daily AI</a>
        </div>
        <div className="flex items-center gap-2.5">
          <a href="/kevin/" className="hidden rounded-full border border-line bg-card px-4 py-1.5 text-[13px] hover:bg-card2 sm:block">Portfolio</a>
          <a href={`mailto:${LINKS.email}`} className="rounded-full bg-ink px-4 py-1.5 text-[13px] text-bg hover:opacity-85">Contact</a>
        </div>
      </div>
    </header>
  );
}

function Archive({ index, current }) {
  const past = index.filter((e) => e.date !== current);
  if (!past.length) return null;
  return (
    <section className={`${W} mt-28`}>
      <div className="flex items-end justify-between border-t border-line pt-10">
        <h2 className="text-[26px] tracking-[-0.015em]"><span className="font-semibold">Past editions.</span> <span className="font-serif text-mute">One a day.</span></h2>
      </div>
      <ul className="mt-6 divide-y divide-line border-b border-line">
        {past.map((e) => (
          <li key={e.date}>
            <a href={`${BASE}/${e.date}`} className="group grid gap-1 py-5 sm:grid-cols-[220px_1fr_auto] sm:items-center sm:gap-8">
              <span className="text-[13px] text-mute">{fmt(e.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
              <span className="text-[17px] font-medium group-hover:underline group-hover:decoration-clay group-hover:decoration-2 group-hover:underline-offset-4">{e.headline}</span>
              <span className="text-[13px] text-mute">{e.count} stories</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Foot() {
  return (
    <footer className="mt-24 bg-[#141413] text-[#faf9f5]">
        <div className={`${W} grid gap-8 py-16 sm:grid-cols-[1fr_auto] sm:items-end`}>
          <div>
            <p className="text-[28px] font-bold">K{"\\"}</p>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-white/55">Daily AI is an automation I built: it reads official sources every morning, picks what matters to engineers and publishes here. Built by Kevin Matos, full stack and AI engineer moving to Dublin.</p>
          </div>
          <div className="flex gap-5 text-[14px] text-white/60">
            <a href="/kevin/" className="hover:text-white">Portfolio</a>
            <a href={LINKS.github} target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="hover:text-white">LinkedIn</a>
          </div>
        </div>
      </footer>
  );
}

function Article({ i, ed }) {
  const others = ed.items.filter((x) => x !== i).slice(0, 3);
  return (
    <main className="pb-10 pt-28 sm:pt-32">
      <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} className="mx-auto max-w-[860px] px-5">
        <a href={`${BASE}/${ed.date}`} className="text-[14px] text-mute hover:text-ink">← Daily AI · {fmt(ed.date, { day: "numeric", month: "long" })}</a>
        <div className="mt-8"><Source i={i} /></div>
        <h1 className="mt-4 text-[36px] font-semibold leading-[1.06] tracking-[-0.025em] sm:text-[54px]">{i.title}</h1>
        {i.deck && <p className="mt-5 font-serif text-[21px] leading-snug text-mute sm:text-[24px]">{i.deck}</p>}
        <div className="mt-6 flex flex-wrap gap-1.5">{i.tags?.map((t) => <span key={t} className="rounded-full border border-line bg-card px-3 py-1 text-[12.5px]">{t}</span>)}</div>
      </motion.header>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.1 }} className="mx-auto mt-10 max-w-[1100px] px-5">
        <div className="overflow-hidden rounded-2xl border border-line bg-card"><Img i={i} className="aspect-[16/8] w-full" /></div>
      </motion.div>

      <div className="mx-auto mt-14 grid max-w-[1100px] gap-12 px-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="min-w-0 text-[18px] leading-[1.75] text-[#2b2a27]">
          {i.sections.map((sec) => (
            <section key={sec.h} className="mt-14 first:mt-0">
              <h2 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">{sec.h}</h2>
              {sec.p.map((t) => <p key={t} className="mt-5">{t}</p>)}
            </section>
          ))}
          <section className="mt-14 rounded-2xl border border-clay/30 bg-clay/[0.06] p-6 sm:p-8">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-clay">Ideas to try</p>
            <ol className="mt-4 space-y-4">
              {i.ideas?.map((t, n) => <li key={t} className="grid grid-cols-[28px_1fr] text-[16.5px] leading-relaxed"><span className="font-mono text-[13px] leading-[1.9] text-clay">{String(n + 1).padStart(2, "0")}</span>{t}</li>)}
            </ol>
          </section>
          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-8">
            <a href={i.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-bg hover:opacity-85">{i.source === "Paper" ? "Read the paper on arXiv" : "Read the official source"} <Arrow /></a>
            {i.hf && <a href={i.hf} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-5 py-2.5 text-[14px] hover:border-ink/25">Discussion <Arrow /></a>}
          </div>
          <p className="mt-6 text-[13px] leading-relaxed text-mute">Written with Claude from the original source and published automatically. Facts come from the source; check it before quoting.</p>
        </article>
        <aside className="space-y-6 self-start lg:sticky lg:top-24">
          <div className="rounded-2xl bg-card p-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-mute">Key points</p>
            <ul className="mt-4 space-y-3 text-[14.5px] leading-relaxed">{i.points?.map((t) => <li key={t} className="relative pl-4 before:absolute before:left-0 before:top-[0.6em] before:size-1.5 before:rounded-full before:bg-ink">{t}</li>)}</ul>
          </div>
          <div className="rounded-2xl border border-line p-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-mute">Why it matters</p>
            <p className="mt-3 text-[14.5px] leading-relaxed">{i.why}</p>
          </div>
        </aside>
      </div>

      {others.length > 0 && (
        <section className={`${W} mt-28`}>
          <div className="flex items-end justify-between border-t border-line pt-10">
            <h2 className="text-[26px] tracking-[-0.015em]"><span className="font-semibold">Also today.</span></h2>
            <a href={`${BASE}/${ed.date}`} className="text-[14px] text-mute hover:text-ink">Full edition →</a>
          </div>
          <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-3">
            {others.map((x) => (
              <a key={x.url} href={x.href} className="group block">
                <div className="overflow-hidden rounded-2xl border border-line bg-card"><Img i={x} className="aspect-[16/10] w-full transition-transform duration-[1.2s] group-hover:scale-[1.04]" /></div>
                <div className="mt-4"><Source i={x} /></div>
                <h3 className="mt-2 text-[19px] font-semibold leading-snug group-hover:underline group-hover:decoration-clay group-hover:decoration-2 group-hover:underline-offset-4">{x.title}</h3>
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function Blog() {
  const [, want, slug] = location.pathname.match(/\/blog\/(\d{4}-\d{2}-\d{2})(?:\/([^/]+))?/) ?? [];
  const [index, setIndex] = useState(null);
  const [ed, setEd] = useState(null);
  const [tab, setTab] = useState("All");
  useEffect(() => {
    fetch("/kevin/news/index.json", { cache: "no-cache" }).then((r) => r.json()).then((idx) => {
      setIndex(idx);
      const d = want && idx.some((e) => e.date === want) ? want : idx[0]?.date;
      if (d) fetch(`/kevin/news/${d}.json`).then((r) => r.json()).then((e) => setEd({ ...e, items: e.items.map((i) => ({ ...i, href: i.slug && i.sections ? `${BASE}/${e.date}/${i.slug}` : i.url })) }));
    }).catch(() => setIndex([]));
  }, [want]);
  useEffect(() => {
    if (!ed) return;
    document.title = `Daily AI · ${fmt(ed.date, { day: "numeric", month: "short" })} | Kevin Matos`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", ed.headline);
  }, [ed]);

  const story = ed && slug ? ed.items.find((i) => i.slug === slug) : null;
  useEffect(() => { if (story) { document.title = `${story.title} | Daily AI`; scrollTo(0, 0); } }, [story]);
  if (story) return <><Top /><Article i={story} ed={ed} /><Foot /></>;
  const no = index ? index.length - index.findIndex((e) => e.date === ed?.date) : 0;
  const tabs = ed ? ["All", ...new Set(ed.items.map((i) => i.source))] : [];
  const items = ed ? ed.items.filter((i) => tab === "All" || i.source === tab) : [];
  const [lead, ...rest] = items;

  return (
    <>
      <Top />
      <main className="pb-10 pt-32 sm:pt-36">
        {!ed ? (
          <div className={`${W} py-40 text-center text-mute`}>{index && !index.length ? "The first edition is on its way." : "Loading today's edition..."}</div>
        ) : (
          <>
            <section className={W}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-mute">
                  <span className="inline-flex items-center gap-2 font-medium text-ink"><span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#3a9a5b] opacity-60" /><span className="relative size-2 rounded-full bg-[#3a9a5b]" /></span>Daily AI</span>
                  <span>Edition {String(no).padStart(3, "0")}</span>
                  <span>{fmt(ed.date)}</span>
                </p>
                <h1 className="mt-6 max-w-5xl text-[38px] leading-[1.04] tracking-[-0.025em] sm:text-[64px]">
                  <span className="font-semibold">{ed.headline}</span>
                </h1>
                <p className="mt-6 max-w-3xl font-serif text-[20px] leading-snug text-mute sm:text-[23px]">{ed.intro}</p>
                <p className="mt-6 text-[13px] text-mute">Collected every morning from Anthropic, OpenAI, Google DeepMind, Hugging Face and arXiv. Summaries written with Claude, always linked to the original.</p>
              </motion.div>
              <div className="mt-10 flex flex-wrap gap-2 border-b border-line pb-8">
                {tabs.map((t) => (
                  <button key={t} onClick={() => setTab(t)} className={`relative rounded-full border px-4 py-1.5 text-[13px] transition-colors ${tab === t ? "border-ink text-bg" : "border-line bg-card hover:bg-card2"}`}>
                    {tab === t && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.4, ease }} />}
                    <span className="relative inline-flex items-center gap-2">{t !== "All" && <span className="size-1.5 rounded-full" style={{ background: tab === t ? "#faf9f5" : SRC[t] }} />}{label(t)} <span className="opacity-50">{t === "All" ? ed.items.length : ed.items.filter((i) => i.source === t).length}</span></span>
                  </button>
                ))}
              </div>
            </section>

            <section className={`${W} mt-12`} key={tab}>
              {lead && <Lead i={lead} />}
              {rest.length > 0 && <div className="mt-20 grid gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3">{rest.map((i, n) => <Story key={i.url} i={i} n={n} />)}</div>}
            </section>

            <Archive index={index} current={ed.date} />
          </>
        )}
      </main>
      <Foot />
    </>
  );
}
