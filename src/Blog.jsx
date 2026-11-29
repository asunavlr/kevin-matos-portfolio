import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { LINKS } from "./data";
import { POSTS, readTime, slugify } from "./posts";

const ease = [0.22, 1, 0.36, 1];
const W = "mx-auto max-w-[1440px] px-5 sm:px-[68px]";
const BASE = "/kevin/blog";
const fmt = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" });

/* `code`, **negrito** e [texto](url) dentro de um parágrafo. */
function Inline({ v }) {
  const parts = v.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((s, i) => {
    if (s.startsWith("`")) return <code key={i} className="rounded-[5px] bg-card2 px-1.5 py-0.5 font-mono text-[0.86em]">{s.slice(1, -1)}</code>;
    if (s.startsWith("**")) return <strong key={i} className="font-semibold text-ink">{s.slice(2, -2)}</strong>;
    const m = s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (m) return <a key={i} href={m[2]} target={m[2].startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="text-ink underline decoration-clay/60 decoration-2 underline-offset-[3px] hover:decoration-clay">{m[1]}</a>;
    return s;
  });
}

function Code({ v, lang }) {
  const [ok, setOk] = useState(false);
  const copy = () => { navigator.clipboard?.writeText(v); setOk(true); setTimeout(() => setOk(false), 1400); };
  return (
    <div className="my-8 overflow-hidden rounded-xl bg-[#1c1c1a] text-[#ecebe4] sm:-mx-6">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[12px] text-white/50">
        <span className="font-mono">{lang}</span>
        <button onClick={copy} className="rounded-md px-2 py-1 transition-colors hover:bg-white/10 hover:text-white">{ok ? "Copied" : "Copy"}</button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.7] sm:p-5"><code>{v}</code></pre>
    </div>
  );
}

function Figure({ src, cap, onZoom }) {
  return (
    <figure className="my-10 sm:-mx-6">
      <button onClick={() => onZoom(src)} className="block w-full cursor-zoom-in overflow-hidden rounded-xl border border-line bg-card">
        <img src={src} alt={cap} loading="lazy" className="w-full transition-transform duration-700 hover:scale-[1.015]" />
      </button>
      {cap && <figcaption className="mt-3 text-center text-[13.5px] text-mute">{cap}</figcaption>}
    </figure>
  );
}

function Block({ b, onZoom }) {
  const id = b.t === "h2" ? slugify(b.v) : undefined;
  switch (b.t) {
    case "h2": return <h2 id={id} className="mt-14 scroll-mt-28 text-[25px] font-semibold leading-tight tracking-[-0.015em] sm:text-[28px]">{b.v}</h2>;
    case "h3": return <h3 className="mt-8 font-mono text-[15px] font-medium text-ink">{b.v}</h3>;
    case "list": return <ul className="my-6 space-y-3">{b.v.map((x) => <li key={x} className="relative pl-6 before:absolute before:left-0 before:top-[0.72em] before:size-1.5 before:rounded-full before:bg-clay"><Inline v={x} /></li>)}</ul>;
    case "code": return <Code v={b.v} lang={b.lang} />;
    case "img": return <Figure src={b.src} cap={b.cap} onZoom={onZoom} />;
    case "note": return <aside className="my-8 rounded-r-xl border-l-[3px] border-clay bg-card px-5 py-4 text-[16px] text-ink"><p className="mb-1 text-[12px] font-semibold uppercase tracking-[0.12em] text-clay">Takeaway</p><Inline v={b.v} /></aside>;
    default: return <p className="my-5"><Inline v={b.v} /></p>;
  }
}

function Tag({ children, on, onClick }) {
  const cls = `rounded-full border px-3 py-1 text-[12.5px] transition-colors ${on ? "border-ink bg-ink text-bg" : "border-line bg-card hover:bg-card2"}`;
  return onClick ? <button onClick={onClick} className={cls}>{children}</button> : <span className={cls}>{children}</span>;
}

function TopBar({ post }) {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/90 backdrop-blur">
      <div className={`${W} flex h-16 items-center justify-between`}>
        <div className="flex items-center gap-3 text-[14px]">
          <a href="/kevin/" className="text-[22px] font-bold tracking-[-0.01em]" aria-label="Kevin Matos portfolio">K{"\\"}</a>
          <span className="text-line">/</span>
          <a href={`${BASE}`} className={post ? "text-mute hover:text-ink" : "font-medium"}>Blog</a>
          {post && <><span className="hidden text-line sm:inline">/</span><span className="hidden max-w-[40vw] truncate font-medium sm:inline">{post.title}</span></>}
        </div>
        <div className="flex items-center gap-2.5">
          <a href="/kevin/" className="hidden rounded-full border border-line bg-card px-4 py-1.5 text-[13px] hover:bg-card2 sm:block">Portfolio</a>
          <a href={`mailto:${LINKS.email}`} className="rounded-full bg-ink px-4 py-1.5 text-[13px] text-bg hover:opacity-85">Contact</a>
        </div>
      </div>
      {post && <motion.div style={{ scaleX: x }} className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-clay" />}
    </header>
  );
}

function Card({ p, big = false }) {
  return (
    <motion.a href={`${BASE}/${p.slug}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className={`group block ${big ? "grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center" : ""}`}>
      <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-line bg-card">
        <img src={p.cover} alt="" className="h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]" />
      </div>
      <div className={big ? "" : "mt-5"}>
        <p className="text-[13px] text-mute">{fmt(p.date)} · {readTime(p)} · {p.project}</p>
        <h2 className={`mt-2 font-semibold tracking-[-0.015em] group-hover:underline group-hover:decoration-clay group-hover:decoration-2 group-hover:underline-offset-4 ${big ? "text-[30px] leading-[1.1] sm:text-[42px]" : "text-[21px] leading-snug"}`}>{p.title}</h2>
        <p className={`mt-3 leading-relaxed text-mute ${big ? "text-[17px]" : "text-[15px]"}`}>{p.sub}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">{p.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
      </div>
    </motion.a>
  );
}

function Index() {
  const tags = [...new Set(POSTS.flatMap((p) => p.tags))];
  const [tag, setTag] = useState(null);
  const list = POSTS.filter((p) => !tag || p.tags.includes(tag));
  const [first, ...rest] = list;
  return (
    <main className={`${W} pb-28 pt-32`}>
      <p className="text-[13px] text-mute">Blog</p>
      <h1 className="mt-3 max-w-3xl text-[38px] leading-[1.08] tracking-[-0.02em] sm:text-[58px]"><span className="font-semibold">Notes from real projects.</span> <span className="font-serif text-mute">Bugs, decisions and what I learned shipping them.</span></h1>
      <div className="mt-10 flex flex-wrap gap-2">
        <Tag on={!tag} onClick={() => setTag(null)}>All</Tag>
        {tags.map((t) => <Tag key={t} on={tag === t} onClick={() => setTag(tag === t ? null : t)}>{t}</Tag>)}
      </div>
      <div className="mt-12 border-t border-line pt-12">
        {first && <Card key={first.slug} p={first} big />}
        {rest.length > 0 && <div className="mt-16 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">{rest.map((p) => <Card key={p.slug} p={p} />)}</div>}
      </div>
    </main>
  );
}

function Toc({ heads }) {
  const [on, setOn] = useState(null);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: "-20% 0px -70% 0px" });
    heads.forEach((h) => { const el = document.getElementById(slugify(h)); el && io.observe(el); });
    return () => io.disconnect();
  }, [heads]);
  return (
    <nav className="sticky top-28 hidden self-start lg:block">
      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-mute">On this page</p>
      <ul className="mt-4 space-y-2.5 border-l border-line">
        {heads.map((h) => (
          <li key={h}><a href={`#${slugify(h)}`} className={`-ml-px block border-l-2 pl-4 text-[13.5px] leading-snug transition-colors ${on === slugify(h) ? "border-clay text-ink" : "border-transparent text-mute hover:text-ink"}`}>{h}</a></li>
        ))}
      </ul>
    </nav>
  );
}

function Share({ p }) {
  const [ok, setOk] = useState(false);
  const url = `https://comply.website${BASE}/${p.slug}`;
  const copy = () => { navigator.clipboard?.writeText(url); setOk(true); setTimeout(() => setOk(false), 1400); };
  const btn = "rounded-full border border-line bg-card px-4 py-1.5 text-[13px] hover:bg-card2";
  return (
    <div className="flex flex-wrap gap-2">
      <a className={btn} target="_blank" rel="noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>Share on LinkedIn</a>
      <button className={btn} onClick={copy}>{ok ? "Link copied" : "Copy link"}</button>
    </div>
  );
}

function Post({ p }) {
  const [zoom, setZoom] = useState(null);
  const heads = p.blocks.filter((b) => b.t === "h2").map((b) => b.v);
  const more = POSTS.filter((x) => x !== p).slice(0, 2);
  useEffect(() => {
    if (!zoom) return;
    const k = (e) => e.key === "Escape" && setZoom(null);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [zoom]);
  return (
    <>
      <main className="pb-24 pt-28 sm:pt-32">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className={`${W}`}>
          <div className="mx-auto max-w-[860px] text-center">
            <div className="flex flex-wrap justify-center gap-1.5">{p.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
            <h1 className="mt-6 text-[36px] font-semibold leading-[1.06] tracking-[-0.025em] sm:text-[58px]">{p.title}</h1>
            <p className="mx-auto mt-5 max-w-[640px] font-serif text-[20px] leading-snug text-mute sm:text-[23px]">{p.sub}</p>
            <div className="mt-8 flex items-center justify-center gap-3 text-[14px]">
              <span className="grid size-9 place-items-center rounded-full bg-ink text-[13px] font-bold text-bg">K{"\\"}</span>
              <div className="text-left leading-tight">
                <p className="font-medium">Kevin Matos</p>
                <p className="text-mute">{fmt(p.date)} · {readTime(p)}</p>
              </div>
            </div>
          </div>
          <div className="mx-auto mt-12 max-w-[1100px] overflow-hidden rounded-2xl border border-line bg-card">
            <img src={p.cover} alt="" className="aspect-[16/8] w-full object-cover object-top" />
          </div>
        </motion.div>

        <div className={`${W} mt-14 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[1fr_minmax(0,680px)_1fr]`}>
          <div className="hidden lg:block" />
          <article className="min-w-0 text-[17.5px] leading-[1.75] text-[#2b2a27]">
            <p className="mb-8 rounded-xl border border-line px-5 py-3.5 text-[14px] leading-relaxed text-mute">From the project <span className="font-medium text-ink">{p.project}</span>. Everything here happened while building it.</p>
            {p.blocks.map((b, k) => <Block key={k} b={b} onZoom={setZoom} />)}
            <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
              <div className="flex flex-wrap gap-1.5">{p.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
              <Share p={p} />
            </div>
            <div className="mt-10 rounded-2xl bg-card p-6 sm:p-8">
              <p className="text-[19px] font-semibold leading-snug">I'm Kevin, a full stack and AI engineer moving to Dublin in January 2027.</p>
              <p className="mt-2 text-[15px] text-mute">I build production web apps, LLM agents and the tools around them. If your team is hiring, I'd like to talk.</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a href={`mailto:${LINKS.email}`} className="rounded-lg bg-ink px-5 py-2.5 text-[14px] font-medium text-bg hover:opacity-85">Get in touch</a>
                <a href="/kevin/" className="rounded-lg border border-line bg-bg px-5 py-2.5 text-[14px] font-medium hover:border-ink/25">See my work</a>
              </div>
            </div>
          </article>
          {heads.length > 1 ? <Toc heads={heads} /> : <div />}
        </div>

        <section className={`${W} mt-24`}>
          <div className="flex items-end justify-between border-t border-line pt-10">
            <h2 className="text-[24px] font-semibold tracking-[-0.015em]">Keep reading</h2>
            <a href={BASE} className="text-[14px] text-mute hover:text-ink">All posts →</a>
          </div>
          <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2">{more.map((x) => <Card key={x.slug} p={x} />)}</div>
        </section>
      </main>
      <AnimatePresence>
        {zoom && (
          <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(null)} className="fixed inset-0 z-[90] grid cursor-zoom-out place-items-center bg-[#141413]/90 p-4 sm:p-10" aria-label="Close image">
            <motion.img initial={{ scale: 0.95 }} animate={{ scale: 1 }} transition={{ duration: 0.4, ease }} src={zoom} alt="" className="max-h-full max-w-full rounded-xl" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

function Foot() {
  return (
    <footer className="bg-[#141413] text-[#faf9f5]">
      <div className={`${W} flex flex-col justify-between gap-6 py-14 text-[14px] sm:flex-row sm:items-center`}>
        <a href="/kevin/" className="text-[28px] font-bold">K{"\\"}</a>
        <div className="flex gap-5 text-white/60">
          <a href={LINKS.github} target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a>
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="hover:text-white">LinkedIn</a>
          <a href={`mailto:${LINKS.email}`} className="hover:text-white">Email</a>
          <span>© 2026 Kevin Matos</span>
        </div>
      </div>
    </footer>
  );
}

export default function Blog() {
  const slug = location.pathname.replace(/\/+$/, "").split("/blog/")[1];
  const post = POSTS.find((p) => p.slug === slug);
  useEffect(() => {
    document.title = post ? `${post.title} | Kevin Matos` : "Blog | Kevin Matos";
    document.querySelector('meta[name="description"]')?.setAttribute("content", post ? post.sub : "Notes from real projects by Kevin Matos, full stack and AI engineer.");
    scrollTo(0, 0);
  }, [post]);
  return (
    <>
      <TopBar post={post} />
      {post ? <Post p={post} /> : <Index />}
      <Foot />
    </>
  );
}
