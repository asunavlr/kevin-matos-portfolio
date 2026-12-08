/* Edição diária de AI news: coleta fontes oficiais, resume com Claude, grava em public/news.
   Uso: node scripts/daily-news.mjs [--deploy]
   Resume via ANTHROPIC_API_KEY se existir; senão usa o CLI `claude -p` logado nesta máquina. */
import { execFileSync, execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public/news");
const UA = { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15" };
const today = new Date().toLocaleDateString("en-CA");
const DAY = 864e5;
const recent = (d, days) => d && Date.now() - new Date(d).getTime() < days * DAY;

const get = async (u, type = "text") => {
  try {
    const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(20000) });
    return r.ok ? await r[type]() : null;
  } catch { return null; }
};
const meta = (html, prop) => html?.match(new RegExp(`<meta[^>]+(?:property|name)="${prop}"[^>]+content="([^"]*)"`, "i"))?.[1] ?? html?.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="${prop}"`, "i"))?.[1];
const decode = (s = "") => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

async function rss(source, url, days = 7) {
  const xml = await get(url);
  if (!xml) return [];
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, x]) => ({
    source,
    title: decode(x.match(/<title>([\s\S]*?)<\/title>/)?.[1]),
    url: decode(x.match(/<link>([\s\S]*?)<\/link>/)?.[1]),
    date: x.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1],
    text: decode(x.match(/<description>([\s\S]*?)<\/description>/)?.[1]).slice(0, 800),
  })).filter((i) => recent(i.date, days)).slice(0, 6);
}

async function anthropic() {
  const html = await get("https://www.anthropic.com/news");
  const slugs = [...new Set([...(html ?? "").matchAll(/href="\/news\/([a-z0-9-]+)"/g)].map((m) => m[1]))].filter((s) => s !== "announcements").slice(0, 12);
  const out = [];
  for (const s of slugs) {
    const url = `https://www.anthropic.com/news/${s}`;
    const page = await get(url);
    const date = meta(page, "article:published_time");
    if (!recent(date, 7)) continue;
    out.push({ source: "Anthropic", title: decode(meta(page, "og:title") || s), url, date, image: meta(page, "og:image"), text: decode(meta(page, "og:description")) });
  }
  return out;
}

async function papers() {
  const list = (await get("https://huggingface.co/api/daily_papers?limit=50", "json")) ?? [];
  return list.sort((a, b) => b.paper.upvotes - a.paper.upvotes).slice(0, 6).map(({ paper: p, thumbnail }) => ({
    source: "Paper", title: p.title, url: `https://arxiv.org/abs/${p.id}`, hf: `https://huggingface.co/papers/${p.id}`, date: p.publishedAt,
    image: thumbnail, upvotes: p.upvotes, org: p.organization?.fullname, text: (p.summary || "").slice(0, 1200),
  }));
}

/* Abre a página de cada notícia: imagem oficial e o texto real, para o resumo não ficar só no título. */
async function enrich(items) {
  for (const i of items) {
    const html = await get(i.source === "Paper" ? i.url.replace("/abs/", "/html/") : i.url);
    if (!html) continue;
    if (i.source !== "Paper") i.image ??= meta(html, "og:image")?.replace(/&amp;/g, "&") ?? null;
    const body = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => decode(m[1])).filter((t) => t.length > 60).join(" ");
    i.text = [i.source === "Paper" ? "" : decode(meta(html, "og:description") || ""), i.text, body].filter(Boolean).join(" ").slice(0, 7000);
  }
  return items;
}

function ask(prompt) {
  if (process.env.ANTHROPIC_API_KEY) {
    const body = JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 32000, messages: [{ role: "user", content: prompt }] });
    const res = execFileSync("curl", ["-s", "https://api.anthropic.com/v1/messages", "-H", `x-api-key: ${process.env.ANTHROPIC_API_KEY}`, "-H", "anthropic-version: 2023-06-01", "-H", "content-type: application/json", "-d", "@-"], { input: body, maxBuffer: 1e8 }).toString();
    return JSON.parse(res).content[0].text;
  }
  try { return execFileSync("claude", ["-p", "--output-format", "text"], { input: prompt, maxBuffer: 1e8, timeout: 1200000 }).toString(); }
  catch (e) { // às vezes o CLI termina a resposta mas não sai; aproveita a saída se já tiver o JSON completo
    const out = e.stdout?.toString() || "";
    try { JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1)); console.error("claude não saiu, usando a saída"); return out; } catch { throw e; }
  }
}

const PROMPT = (items) => `You write "Daily AI", a short daily briefing for software engineers, published on Kevin Matos's portfolio.
Below are today's candidate items from official sources (JSON). Use ONLY facts present in each item's title and text. Never invent numbers, quotes or claims. Skip items whose text is too thin to summarize; never write that the source gave little detail.

Pick the 6 to 9 most relevant items (always keep Anthropic items, keep 3 to 4 papers, prefer items useful to engineers building with AI).
Return ONLY a JSON object, no prose, no code fences:
{
  "headline": "one line, max 70 chars, the story of the day",
  "intro": "2 sentences on what today's edition is about",
  "items": [
    {
      "id": <index from input>,
      "title": "clean title, max 90 chars",
      "summary": "2 to 3 plain sentences: what it is",
      "why": "1 sentence: why it matters for engineers",
      "idea": "1 sentence: a concrete thing an engineer could build or try with it",
      "tags": ["1 to 3 short tags"],
      "slug": "short-url-slug",
      "deck": "1 sentence standfirst under the title",
      "sections": [
        { "h": "What happened", "p": ["2 to 3 paragraphs"] },
        { "h": "How it works", "p": ["2 to 3 paragraphs on the method or product, with the concrete details from the text"] },
        { "h": "The numbers", "p": ["1 to 2 paragraphs with results and figures from the text; omit this section if there are none"] },
        { "h": "Limits and open questions", "p": ["1 paragraph, only what the text supports"] }
      ],
      "points": ["3 to 5 key facts, one line each"],
      "ideas": ["3 concrete things an engineer could build or try, one sentence each"]
    }
  ]
}
Order items by importance. Each item is a full article of 400 to 700 words, like a clear tech blog post, built only from the text of that item. Plain, direct English. No em dashes. No hype words like "revolutionary" or "game-changing".

ITEMS:
${JSON.stringify(items.map((x, id) => ({ id, source: x.source, title: x.title, org: x.org, text: x.text })), null, 1)}`;

/* Não repete o que já saiu em edições anteriores. */
const seen = new Set();
if (existsSync(join(OUT, "index.json"))) for (const e of JSON.parse(readFileSync(join(OUT, "index.json"), "utf8"))) {
  if (e.date === today) continue;
  try { JSON.parse(readFileSync(join(OUT, `${e.date}.json`), "utf8")).items.forEach((i) => seen.add(i.url)); } catch {}
}
const fresh = (xs) => xs.filter((x) => !seen.has(x.url));
/* Ao acordar o Mac a rede pode ainda não estar pronta: espera e tenta de novo. */
for (let n = 0; n < 10 && !(await get("https://huggingface.co/api/daily_papers?limit=1")); n++) await new Promise((r) => setTimeout(r, 30000));
const all = fresh([
  ...(await anthropic()),
  ...(await rss("OpenAI", "https://openai.com/news/rss.xml")),
  ...(await rss("Google DeepMind", "https://deepmind.google/blog/rss.xml")),
  ...(await rss("Hugging Face", "https://huggingface.co/blog/feed.xml")),
  ...(await papers()),
]);
await enrich(all);
console.log(`collected ${all.length} items`);
if (!all.length) process.exit(1);

const raw = ask(PROMPT(all));
const ed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
const picked = (ed.items.filter((x) => all[x.id]).map((x) => ({ ...x, src: all[x.id] })));
const edition = {
  date: today,
  headline: ed.headline,
  intro: ed.intro,
  items: picked.map(({ src, id, ...x }) => ({ ...x, source: src.source, org: src.org ?? null, url: src.url, hf: src.hf ?? null, image: src.image ?? null, published: src.date ? new Date(src.date).toISOString().slice(0, 10) : null })),
};

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, `${today}.json`), JSON.stringify(edition, null, 1));
const idxFile = join(OUT, "index.json");
const idx = existsSync(idxFile) ? JSON.parse(readFileSync(idxFile, "utf8")) : [];
const entry = { date: today, headline: edition.headline, count: edition.items.length, image: edition.items.find((i) => i.image)?.image ?? null };
writeFileSync(idxFile, JSON.stringify([entry, ...idx.filter((e) => e.date !== today)].slice(0, 365), null, 1));
console.log(`wrote ${today}: ${edition.items.length} items · ${edition.headline}`);

if (process.argv.includes("--deploy")) {
  const sh = (c) => execSync(c, { cwd: ROOT, stdio: "inherit" });
  sh("git add public/news && git commit -qm \"Daily AI: " + today + "\" && git push -q || true");
  sh("npx -y vercel@latest deploy --prod --yes");
}
