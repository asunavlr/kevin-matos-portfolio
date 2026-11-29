/* Posts do blog. Cada bloco: p, h2, h3, list, code, img, note, quote.
   Dentro de texto: `code`, **negrito** e [link](url). */
export const POSTS = [
  {
    slug: "safari-99-zoom-freeze",
    title: "My site froze at 99% zoom",
    sub: "A smooth-scroll library, a heavy footer and one stray Cmd+minus. How I debugged a page that only broke on my own Mac.",
    date: "2026-11-29",
    tags: ["Frontend", "Performance", "Safari"],
    project: "Elegance Joias",
    cover: "/kevin/blog/elegance-footer.jpg",
    blocks: [
      { t: "p", v: "I was building a black and white site for a silver jewelry store: big serif type, a giant metallic wordmark in the footer, smooth scrolling everywhere. On my screen it looked great. Then I scrolled to the end and the whole page stopped. Not slow. Stuck, like there was more content below that the browser refused to show." },
      { t: "img", src: "/kevin/blog/elegance-footer.jpg", cap: "The footer where everything stopped. Giant wordmark, silver gradient." },
      { t: "h2", v: "First guess: the footer is too heavy" },
      { t: "p", v: "The footer was the obvious suspect, so I went after it first:" },
      { t: "list", v: [
        "The wordmark used `background-clip: text` with a gradient at a huge font size. Safari repaints that on every frame while scrolling.",
        "The header had `backdrop-filter: blur()`, which forces the browser to blur whatever passes behind it, every frame.",
        "A few elements had `will-change`, which keeps extra layers in GPU memory for good.",
      ] },
      { t: "p", v: "I replaced the text gradient with an SVG `linearGradient`, made the other silver text a solid color, removed the blur and `will-change`, and turned a JavaScript scroll indicator into a plain CSS animation. The page got lighter. It still froze." },
      { t: "h2", v: "The real cause: zoom at 99%" },
      { t: "p", v: "Then I noticed something small: my tab was at **99%** zoom, not 100%. I had hit Cmd+minus at some point without noticing. At exactly 100% the page scrolled fine. At 99% it stuck at the bottom." },
      { t: "p", v: "The site used **Lenis**, a smooth-scroll library. Instead of letting the browser scroll, it intercepts the wheel and animates the position itself, computing how far the page can go from the document height." },
      { t: "p", v: "My best explanation: with a fractional zoom, sizes stop being whole pixels. The height Lenis measured and the real scrollable height can disagree by a fraction of a pixel, and a heavy repaint at the bottom made it worse. Lenis kept animating toward a target the browser would not accept, so the page sat there, as if more content was coming." },
      { t: "note", v: "If a bug only happens on your machine, check zoom level, OS scaling and browser extensions before rewriting code." },
      { t: "h2", v: "The fix: delete the library" },
      { t: "p", v: "The honest fix was to remove Lenis and go back to native scrolling. Browsers already scroll smoothly on trackpads, and native scroll respects zoom, accessibility settings and every edge case Safari has." },
      { t: "p", v: "The one thing Lenis gave me was smooth jumps to anchors like `#catalogo/aneis`. That takes a few lines, roughly:" },
      { t: "code", lang: "js", v: `function useAnchors() {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1).split("/")[0];
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      history.pushState(null, "", a.getAttribute("href"));
      dispatchEvent(new HashChangeEvent("hashchange"));
      el.scrollIntoView({ behavior: "smooth" });
    };
    addEventListener("click", onClick);
    return () => removeEventListener("click", onClick);
  }, []);
}` },
      { t: "h2", v: "What I took from it" },
      { t: "list", v: [
        "**Native first.** A scroll library has to be worth the bugs it brings. Most sites do not need one.",
        "**Test the weird setups.** Fractional zoom, Safari, low-power Macs. Real users have all of them.",
        "**Cheap effects at big sizes are not cheap.** Gradients clipped to text and backdrop blur cost a lot when they cover half the screen.",
      ] },
      { t: "p", v: "The site is live at [elegance-joias-tau.vercel.app](https://elegance-joias-tau.vercel.app). Try it at 99%." },
    ],
  },
  {
    slug: "job-radar-dublin",
    title: "I built my own job radar for Dublin",
    sub: "Five job sources, one SQLite cache and a filter that keeps Dublin, Ohio out of my feed. Notes from the tool I use every day to plan my move.",
    date: "2026-11-24",
    tags: ["Backend", "Scraping", "Next.js"],
    project: "Prospect Comply",
    cover: "/kevin/shots/prospect-jobs.jpg",
    blocks: [
      { t: "p", v: "I am moving to Dublin in January 2027. Looking for a job from another country means ten tabs open every morning: LinkedIn, company career pages, Irish job boards, agencies, events. So I did what developers do and built a tool instead." },
      { t: "img", src: "/kevin/shots/prospect-jobs.jpg", cap: "The jobs view: every source in one list, with a match score against my CV." },
      { t: "h2", v: "One list, many sources" },
      { t: "p", v: "Jobs come from LinkedIn, Greenhouse, Ashby, Workday and JobsIreland. Each source has its own shape, so everything is normalized from JSON-LD, the ATS public APIs or raw HTML into one record before it touches the UI." },
      { t: "p", v: "Later I added IrishJobs, Jobs.ie, RecruitIreland and agencies like Cpl, FRS and Collins McNicholas. Scraping each of them would mean ten fragile parsers, so they go through a search API with a `site:` query instead, cached for 12 hours." },
      { t: "h2", v: "Stale-while-revalidate, on SQLite" },
      { t: "p", v: "Nobody wants to wait for five scrapers on every page load. The page answers instantly from a SQLite cache, then refreshes in the background. Simplified:" },
      { t: "code", lang: "ts", v: `async function cached<T>(key: string, maxAgeMs: number, load: () => Promise<T>) {
  const row = db.prepare("SELECT payload, fetched_at FROM job_cache WHERE query = ?").get(key)
  const fresh = row && Date.now() - row.fetched_at < maxAgeMs
  if (row && !fresh) refresh(key, load)       // serve old data, update behind the scenes
  if (row) return JSON.parse(row.payload) as T
  return refresh(key, load)                   // first time: wait once
}` },
      { t: "p", v: "Each source also runs one request at a time with backoff. Getting rate-limited is slower than being polite." },
      { t: "h2", v: "The Dublin, Ohio problem" },
      { t: "p", v: "When I added a tab that searches tech events, the first results were great meetups... in Dublin, Ohio. Search engines do not know which Dublin you mean." },
      { t: "p", v: "The fix is boring and works: a regex that drops results mentioning Ohio, Columbus or US state names, and a second one that keeps only tech topics. No model needed." },
      { t: "code", lang: "ts", v: `const NOT_IE = /ohio|columbus|dayton|\\bOH\\b|california|georgia|virginia|united states/i
const TECH = /tech|develop|code|coding|software|engineer|\\bAI\\b|machine learning|data|python|javascript|startup|cloud|devops|llm/i

if (!/dublin/i.test(text) || NOT_IE.test(text) || !TECH.test(text)) continue` },
      { t: "img", src: "/kevin/shots/prospect-map.jpg", cap: "The same tool also maps rentals near the companies I apply to." },
      { t: "h2", v: "Closing the loop with email" },
      { t: "p", v: "Applying is half the work. The other half is remembering who replied. The app reads my inbox over IMAP, classifies each email as an acknowledgement, a reply, an interview or a rejection, and links it to the job it came from. Every morning I get a digest with what is new." },
      { t: "h2", v: "Why build it" },
      { t: "p", v: "It is not a product. It is a tool with one user, and that is the point: I use it every day, so every rough edge gets fixed fast. It is also the most honest way I know to practice scraping, caching, queues and rate limits on real data." },
      { t: "p", v: "There is a public demo [here](https://prospect-comply-production.up.railway.app/demo)." },
    ],
  },
  {
    slug: "one-port-three-whatsapp-providers",
    title: "One port, three WhatsApp providers",
    sub: "How a customer service platform can switch from the official Meta API to an unofficial gateway without a rewrite.",
    date: "2026-11-18",
    tags: ["Architecture", "TypeScript", "WhatsApp"],
    project: "Avodah SAC",
    cover: "/kevin/shots/sac-atendimento.jpg",
    blocks: [
      { t: "p", v: "Together with my business partner, I built the customer service platform of an eyewear distributor: a WhatsApp inbox, tickets, a knowledge base and dashboards, running on a server we manage ourselves." },
      { t: "img", src: "/kevin/shots/sac-atendimento.jpg", cap: "The inbox: optical stores, end customers and sales reps in one queue." },
      { t: "p", v: "A platform like this lives or dies by its WhatsApp channel, and the provider is a business decision that keeps changing. The official Meta Cloud API charges per business-initiated conversation and needs approved templates. Unofficial gateways like Evolution are cheaper, but the number can get banned." },
      { t: "h2", v: "The app never talks to a provider" },
      { t: "p", v: "It talks to a port, an interface every provider implements:" },
      { t: "code", lang: "ts", v: `interface WhatsAppChannel {
  readonly provider: string
  readonly requiresTemplate: boolean   // the official API's commercial rule, modelled
  status(): Promise<"connected" | "connecting" | "disconnected" | "banned">
  sendText(msg): Promise<SendResult>
  sendMedia(msg): Promise<SendResult>
  sendTemplate(msg): Promise<SendResult>
  markAsRead(externalId): Promise<void>
  onReceive(handler): void
}` },
      { t: "p", v: "Switching providers is a new adapter, not a rewrite. The inbox, the tickets and the AI layer do not know or care which one is behind the port." },
      { t: "h2", v: "Two small details that carry the design" },
      { t: "h3", v: "requiresTemplate" },
      { t: "p", v: "This flag puts a pricing rule in the type system. The message composer reads it and warns the agent before they send something the official API would reject, instead of the send failing later." },
      { t: "h3", v: "banned" },
      { t: "p", v: "Only unofficial providers can get a number banned. Making it an explicit state means the UI can tell the team what happened, instead of messages silently not arriving." },
      { t: "note", v: "Model the business rules you are afraid of. If a state can happen in production, give it a name in your types." },
      { t: "h2", v: "Working without a phone" },
      { t: "p", v: "Until the client had a dedicated number, a simulated channel implemented the same port. Every screen worked end to end, demos ran without risking a real number, and tests did not need WhatsApp at all." },
      { t: "img", src: "/kevin/shots/sac-ia.jpg", cap: "The AI layer sits on top of the same port and drafts answers from the knowledge base." },
      { t: "p", v: "It is the classic ports and adapters idea. What made it worth it here was not elegance: the provider decision really did change during the project, and the code did not have to." },
    ],
  },
];

const words = (p) => p.blocks.reduce((n, b) => n + JSON.stringify(b.v ?? "").split(/\s+/).length, 0);
export const readTime = (p) => `${Math.max(1, Math.round(words(p) / 220))} min read`;
export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
