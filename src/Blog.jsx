import { useEffect } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { LINKS } from "./data";
import { NOW, POSTS, readTime } from "./posts";

const ease = [0.22, 1, 0.36, 1];
const BASE = "/kevin/blog";
const fmt = (d, o = { day: "numeric", month: "long", year: "numeric" }) => new Date(d + "T12:00:00").toLocaleDateString("en-IE", o);
const COL = "mx-auto w-full max-w-[680px] px-5";

/* **negrito**, `código` e [texto](url) dentro de um parágrafo. */
function Inline({ v }) {
  return v.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((s, i) => {
    if (s.startsWith("`")) return <code key={i} className="rounded bg-card2 px-1 font-mono text-[0.8em]">{s.slice(1, -1)}</code>;
    if (s.startsWith("**")) return <strong key={i} className="font-semibold text-ink">{s.slice(2, -2)}</strong>;
    const m = s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (m) return <a key={i} href={m[2]} target="_blank" rel="noreferrer" className="underline decoration-ink/25 underline-offset-[3px] hover:decoration-ink">{m[1]}</a>;
    return s;
  });
}

function Block({ b }) {
  switch (b.t) {
    case "h2": return <h2 className="mt-12 font-sans text-[13px] font-semibold uppercase tracking-[0.14em] text-mute">{b.v}</h2>;
    case "list": return <ul className="mt-4 space-y-3">{b.v.map((x) => <li key={x} className="relative pl-5 before:absolute before:left-0 before:text-mute before:content-['–']"><Inline v={x} /></li>)}</ul>;
    case "quote": return <blockquote className="my-10 border-l-2 border-ink pl-5 text-[24px] italic leading-snug text-ink">{b.v}</blockquote>;
    case "img": return <figure className="my-10"><img src={b.src} alt={b.cap || ""} className="w-full rounded-lg" />{b.cap && <figcaption className="mt-2 text-center font-sans text-[13px] text-mute">{b.cap}</figcaption>}</figure>;
    default: return <p className="mt-5"><Inline v={b.v} /></p>;
  }
}

function Top({ post }) {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[880px] items-center justify-between px-5 text-[14px]">
        <a href="/kevin/" className="text-[20px] font-bold" aria-label="Portfolio">K{"\\"}</a>
        <nav className="flex gap-5 text-mute">
          <a href={BASE} className={post ? "hover:text-ink" : "text-ink"}>Journal</a>
          <a href="/kevin/" className="hover:text-ink">Work</a>
          <a href={`mailto:${LINKS.email}`} className="hover:text-ink">Contact</a>
        </nav>
      </div>
      {post && <motion.div style={{ scaleX: x }} className="h-px origin-left bg-ink" />}
    </header>
  );
}

function Index() {
  const years = [...new Set(POSTS.map((p) => p.date.slice(0, 4)))];
  return (
    <main className={`${COL} pb-28 pt-36`}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
        <h1 className="font-serif text-[44px] leading-[1.05] sm:text-[56px]">Journal</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-mute">What I'm doing, planning and learning, on the way from Brazil to Dublin. Written as it happens, kept short.</p>
      </motion.div>

      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.1 }} className="mt-12 rounded-2xl bg-card p-6">
        <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-mute"><span className="size-1.5 animate-pulse rounded-full bg-[#3a9a5b]" />Now</p>
        <dl className="mt-4 space-y-2.5 text-[15px]">
          {NOW.map(([k, v]) => <div key={k} className="grid gap-0.5 sm:grid-cols-[110px_1fr]"><dt className="text-mute">{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </motion.section>

      {years.map((y) => (
        <section key={y} className="mt-16">
          <h2 className="text-[13px] text-mute">{y}</h2>
          <ul className="mt-3 border-t border-line">
            {POSTS.filter((p) => p.date.startsWith(y)).map((p, i) => (
              <motion.li key={p.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.15 + i * 0.06 }} className="border-b border-line">
                <a href={`${BASE}/${p.slug}`} className="group grid grid-cols-[64px_1fr] gap-4 py-6 sm:grid-cols-[90px_1fr]">
                  <time className="pt-1.5 text-[13px] tabular-nums text-mute">{fmt(p.date, { day: "numeric", month: "short" })}</time>
                  <div>
                    <h3 className="font-serif text-[24px] leading-tight transition-colors group-hover:text-mute">{p.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-mute">{p.sub}</p>
                  </div>
                </a>
              </motion.li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

function Post({ p }) {
  const i = POSTS.indexOf(p);
  const [newer, older] = [POSTS[i - 1], POSTS[i + 1]];
  return (
    <main className="pb-28 pt-36">
      <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className={COL}>
        <a href={BASE} className="text-[14px] text-mute hover:text-ink">← Journal</a>
        <p className="mt-10 text-[13px] text-mute">{fmt(p.date)} · {readTime(p)} read</p>
        <h1 className="mt-3 font-serif text-[40px] leading-[1.08] sm:text-[52px]">{p.title}</h1>
        <p className="mt-4 text-[18px] leading-relaxed text-mute">{p.sub}</p>
        <div className="mt-10 border-t border-line pt-4 font-serif text-[20px] leading-[1.7] text-[#2b2a27]">
          {p.blocks.map((b, k) => <Block key={k} b={b} />)}
        </div>
        <p className="mt-14 font-serif text-[20px] italic text-mute">Kevin</p>

        <div className="mt-14 rounded-2xl bg-card p-6 text-[15px] leading-relaxed">
          <p>Full stack and AI engineer, moving to Dublin in January 2027. If your team is hiring, or you just want to say hi, my inbox is open.</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-medium">
            <a href={`mailto:${LINKS.email}`} className="underline underline-offset-4">Email</a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="underline underline-offset-4">LinkedIn</a>
            <a href="/kevin/" className="underline underline-offset-4">My work</a>
          </div>
        </div>

        <nav className="mt-14 grid gap-6 border-t border-line pt-8 sm:grid-cols-2">
          {older ? <a href={`${BASE}/${older.slug}`} className="group"><p className="text-[13px] text-mute">← Older</p><p className="mt-1 font-serif text-[20px] leading-snug group-hover:text-mute">{older.title}</p></a> : <span />}
          {newer && <a href={`${BASE}/${newer.slug}`} className="group sm:text-right"><p className="text-[13px] text-mute">Newer →</p><p className="mt-1 font-serif text-[20px] leading-snug group-hover:text-mute">{newer.title}</p></a>}
        </nav>
      </motion.article>
    </main>
  );
}

export default function Blog() {
  const slug = location.pathname.replace(/\/+$/, "").split("/blog/")[1];
  const post = POSTS.find((p) => p.slug === slug);
  useEffect(() => {
    document.title = post ? `${post.title} | Kevin Matos` : "Journal | Kevin Matos";
    document.querySelector('meta[name="description"]')?.setAttribute("content", post ? post.sub : "What Kevin Matos is doing, planning and learning on the way to Dublin.");
  }, [post]);
  return (
    <>
      <Top post={post} />
      {post ? <Post p={post} /> : <Index />}
      <footer className={`${COL} flex justify-between border-t border-line py-8 text-[13px] text-mute`}>
        <span>© 2026 Kevin Matos</span>
        <span className="flex gap-4"><a href={LINKS.github} target="_blank" rel="noreferrer" className="hover:text-ink">GitHub</a><a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="hover:text-ink">LinkedIn</a></span>
      </footer>
    </>
  );
}
