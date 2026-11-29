/* Diário: o que estou fazendo, planos, aprendizados. Blocos: p, h2, list, quote, img.
   Dentro de texto: **negrito**, `código` e [link](url). */
export const NOW = [
  ["Where", "Brazil, moving to Dublin in January 2027"],
  ["Working on", "Client sites at Comply and the Avodah SAC, with my partner"],
  ["Building", "Hey, mate!, a guide for people moving to Dublin"],
  ["Studying", "Algorithms and system design for interviews"],
];

export const POSTS = [
  {
    slug: "november-in-short",
    title: "November, in short",
    sub: "Certificates, two new client projects, interview practice and the start of this journal.",
    date: "2026-11-29",
    blocks: [
      { t: "p", v: "A busy month. Writing it down so I remember what actually happened, not just how tired I was." },
      { t: "h2", v: "Done" },
      { t: "list", v: [
        "**English C2.** EF SET, 80 out of 100. One less thing to worry about for Ireland.",
        "**AI Agents Course** from Hugging Face, with a final project that scored 70% on the GAIA benchmark.",
        "A batch of Anthropic courses on the API, MCP and Claude Code, plus Intermediate Machine Learning on Kaggle.",
        "**Goiás Direto**, the MVP of an economic news portal, built on top of a base I already had.",
        "A black and white site for a friend's silver jewelry store. Learned more about Safari than I wanted to.",
      ] },
      { t: "h2", v: "In progress" },
      { t: "list", v: [
        "The Avodah SAC, the customer service platform my partner and I run for an eyewear distributor.",
        "Interview practice almost every day: arrays, hash maps, sliding window.",
        "Hey, mate!, the Dublin guide I wish I had.",
      ] },
      { t: "h2", v: "Next month" },
      { t: "p", v: "Close the year with the clients I have, keep practicing, and start the boring part of moving: documents, accommodation, a first month budget." },
    ],
  },
  {
    slug: "moving-to-dublin",
    title: "Moving to Dublin in January",
    sub: "The plan, the checklist and what I am doing from here before I land.",
    date: "2026-11-22",
    blocks: [
      { t: "p", v: "In January 2027 I move to Dublin. This post is the plan, written down so I can come back and check what worked." },
      { t: "h2", v: "Before I go" },
      { t: "list", v: [
        "**Job search from Brazil.** A small tool pulls jobs from LinkedIn, company career pages and Irish boards into one list, and marks which companies already sponsored work permits.",
        "**A CV the Irish way.** Shorter, no photo, no age, results first.",
        "**Talking to people.** Connecting with recruiters and developers in Dublin, and saving tech events for the first weeks.",
        "**English.** Took the EF SET and got C2. Still practicing out loud every day.",
      ] },
      { t: "h2", v: "First weeks there" },
      { t: "list", v: [
        "Find a room without falling for a scam. There are a lot of them.",
        "PPS number, bank account, phone.",
        "Go to meetups. Say yes to coffee.",
      ] },
      { t: "h2", v: "Building it in public" },
      { t: "p", v: "Everything I learn about moving is going into **Hey, mate!**: a checklist generated from your arrival date, real costs with a live euro rate, a map and a room scam checker. If it helps me, it can help the next person too." },
      { t: "quote", v: "Land, find a team that ships, keep building." },
    ],
  },
  {
    slug: "interview-practice",
    title: "What I am practicing for tech interviews",
    sub: "Not a list of 300 problems. A few patterns, repeated until they feel obvious.",
    date: "2026-11-15",
    blocks: [
      { t: "p", v: "Shipping software and live coding with someone watching are different skills. So the second one gets trained like a skill: short sessions, a few patterns, explaining out loud." },
      { t: "h2", v: "The patterns" },
      { t: "list", v: [
        "**Hash maps** for counting and lookups: Two Sum, Valid Anagram, Group Anagrams, Top K Frequent.",
        "**Sets** for \"have I seen this?\": Contains Duplicate, Longest Consecutive Sequence.",
        "**Best so far** in one pass: Best Time to Buy and Sell Stock.",
        "**Sliding window**: Longest Substring Without Repeating Characters.",
      ] },
      { t: "h2", v: "How I practice" },
      { t: "list", v: [
        "Ask first. How big is the input, can it be empty, can it be negative.",
        "Say the brute force out loud, then improve it.",
        "Write it, then run a small example by hand before calling it done.",
        "Explain time and space. And why a `while` inside a `for` is not always O(n²).",
        "Redo the same problem alone the next day, without looking.",
      ] },
      { t: "h2", v: "What changed" },
      { t: "p", v: "At first I froze looking for the clever trick. Now I start from the slow version and the trick usually shows up on its own. That alone made it less scary." },
    ],
  },
];

const words = (p) => p.blocks.reduce((n, b) => n + JSON.stringify(b.v ?? "").split(/\s+/).length, 0);
export const readTime = (p) => `${Math.max(1, Math.round(words(p) / 200))} min`;
