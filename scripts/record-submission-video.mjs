import { chromium } from "@playwright/test";
import { mkdir, readFile, rename } from "node:fs/promises";
import path from "node:path";

const base = process.env.SOFER_DEMO_URL ?? "https://aisofer.tech";
const output = path.resolve(process.env.SOFER_DEMO_RAW ?? ".tmp/video-build/raw");
await mkdir(output, { recursive: true });

const requestedScenes = new Set(
  (process.env.SOFER_DEMO_SCENES ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
);
const scenes = [
  { id: "01-introduction", duration: 20.2 },
  { id: "02-deterministic-learning", duration: 23.7 },
  { id: "03-hybrid-boundary", duration: 39.2 },
  { id: "04-practice-progress-dictionary", duration: 24.1 },
  { id: "05-community-messenger", duration: 23.2 },
  { id: "06-architecture-close", duration: 36.7 },
].filter((scene) => requestedScenes.size === 0 || requestedScenes.has(scene.id));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const qaCapture = async (file, title) => {
  const bytes = await readFile(path.resolve(file));
  const src = `data:image/png;base64,${bytes.toString("base64")}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;background:#18261f;font-family:Inter,ui-sans-serif,system-ui,sans-serif}
  body{display:grid;place-items:center}.frame{position:relative;width:1200px;height:660px;border-radius:24px;overflow:hidden;background:#fff;box-shadow:0 24px 70px #0008}
  img{width:100%;height:100%;object-fit:cover;object-position:top}.label{position:absolute;left:24px;bottom:24px;padding:12px 18px;border-radius:999px;background:#153a32e8;color:#fff;font-size:18px;font-weight:700;box-shadow:0 5px 20px #0005}
  .title{position:absolute;top:24px;left:24px;padding:10px 16px;border-radius:10px;background:#fffef2e8;color:#18362e;font-size:21px;font-weight:800}
  </style></head><body><div class="frame"><img src="${src}" alt=""><div class="title">${title}</div><div class="label">Verified live QA capture · November 27, 2026</div></div></body></html>`;
};
const slide = (title, subtitle, items, accent = "#c66a3d") => `<!doctype html>
<html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;font-family:Inter,ui-sans-serif,system-ui,sans-serif;background:#f8f2e8;color:#172820}
body{display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 85% 12%,#f3d8bd 0,transparent 28%),linear-gradient(135deg,#fbf8f0,#e9f0e9)}
main{width:1080px;min-height:560px;padding:64px 72px;border:1px solid #d7d7cd;border-radius:30px;background:rgba(255,255,255,.9);box-shadow:0 24px 70px #274b3830}
.brand{font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#2e6558;font-size:19px}.rule{width:84px;height:7px;border-radius:10px;background:${accent};margin:22px 0}
h1{font-size:58px;line-height:1.04;margin:0;max-width:920px}h2{font-size:26px;font-weight:500;color:#40564d;margin:20px 0 30px;max-width:900px}
ul{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:0;padding:0;list-style:none}li{font-size:22px;line-height:1.35;padding:18px 20px;border-radius:16px;background:#edf3ee;border:1px solid #d8e5dc}
.footer{margin-top:34px;font-size:18px;color:#52635b}.honest{background:#fff3df;border-color:#e9c489}.code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#285e52}
</style></head><body><main><div class="brand">Sofer · Firebase Hybrid AI</div><div class="rule"></div><h1>${title}</h1><h2>${subtitle}</h2><ul>${items.map((item) => `<li class="${item.className ?? ""}">${item.text}</li>`).join("")}</ul><div class="footer">Live app: <span class="code">aisofer.tech</span></div></main></body></html>`;

const browser = await chromium.launch({ headless: true });
try {
  for (const scene of scenes) {
    const dir = path.join(output, scene.id);
    await mkdir(dir, { recursive: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir, size: { width: 1280, height: 720 } },
      colorScheme: "light",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    await page.addInitScript(() => localStorage.clear());
    const started = Date.now();

    if (scene.id === "01-introduction") {
      await page.setContent(slide(
        "Arabic, one real sentence at a time",
        "A guest-first learning path with optional, bounded Firebase AI help.",
        [
          { text: "Reviewed Arabic sentences and deterministic grading" },
          { text: "Local progress with optional account sync" },
          { text: "Visible cloud and device inference boundaries" },
          { text: "Curated learning remains available during AI failure" },
        ],
      ));
      await sleep(4200);
      await page.goto(base, { waitUntil: "networkidle" });
      await page.getByRole("heading", { name: /A new language/i }).waitFor();
      await sleep(4200);
      await page.getByRole("link", { name: /Start your first lesson/i }).click();
      await page.getByRole("heading", { name: /Greetings and basic courtesies/i }).waitFor();
      await sleep(5000);
    }

    if (scene.id === "02-deterministic-learning") {
      await page.goto(`${base}/lessons/greetings-1`, { waitUntil: "networkidle" });
      await sleep(1800);
      await page.locator("button.token").first().click();
      await sleep(3800);
      await page.getByRole("button", { name: "Mark as tricky", exact: true }).click();
      await sleep(2200);
      await page.keyboard.press("Escape");
      await sleep(1200);
      await page.getByRole("radio", { name: /When you meet someone/i }).click();
      await sleep(1000);
      await page.getByRole("button", { name: "Check answer", exact: true }).click();
      await page.getByText("Correct.", { exact: true }).waitFor();
      await sleep(4200);
      await page.getByRole("button", { name: "Next sentence", exact: true }).click();
      await page.getByText(/Sentence 2 of 3/).waitFor();
      await sleep(3500);
    }

    if (scene.id === "03-hybrid-boundary") {
      await page.goto(`${base}/lessons/greetings-1`, { waitUntil: "networkidle" });
      const tutor = page.locator("section.ai-tutor").first();
      await tutor.scrollIntoViewIfNeeded();
      await sleep(3500);
      await tutor.getByLabel("Inference mode").selectOption("only_on_device");
      await sleep(3500);
      await tutor.getByLabel("Inference mode").selectOption("only_in_cloud");
      await sleep(3500);
      await page.goto(`${base}/settings`, { waitUntil: "networkidle" });
      await page.getByLabel("AI inference preference").scrollIntoViewIfNeeded();
      await sleep(5000);
      await page.goto("about:blank");
      await page.setContent(slide(
        "Honest hybrid evidence",
        "The routing boundary is live; successful model output is still an explicit evidence gap.",
        [
          { text: "App Check and strict structured output were enforced" },
          { text: "One authorized cloud request reached Firebase AI Logic" },
          { text: "Result: HTTP 429 · no generated answer claimed", className: "honest" },
          { text: "No genuine Chrome device model was available", className: "honest" },
        ],
        "#d8873f",
      ));
      await sleep(14500);
    }

    if (scene.id === "04-practice-progress-dictionary") {
      await page.goto(`${base}/practice`, { waitUntil: "networkidle" });
      await sleep(4500);
      await page.getByRole("button", { name: "Sentence reconstruction" }).click();
      await sleep(4500);
      await page.goto(`${base}/progress`, { waitUntil: "networkidle" });
      await sleep(4500);
      await page.goto(`${base}/dictionary`, { waitUntil: "networkidle" });
      await page.getByLabel("Word or meaning").fill("سلام");
      await sleep(6500);
    }

    if (scene.id === "05-community-messenger") {
      await page.setContent(await qaCapture(
        "docs/submissions/firebase-2026/assets/community.png",
        "Community",
      ));
      await sleep(7200);
      await page.setContent(await qaCapture(
        "docs/submissions/firebase-2026/assets/messenger.png",
        "Messenger",
      ));
      await sleep(7200);
      await page.setContent(slide(
        "Social learning with explicit boundaries",
        "Realtime features support retention without changing reviewed curriculum.",
        [
          { text: "Rule-enforced authorship and membership" },
          { text: "Reporting, blocking, throttling, and tombstones" },
          { text: "Canonical two-member conversation IDs" },
          { text: "User content never becomes trusted lesson content" },
        ],
        "#497b70",
      ));
      await sleep(7000);
    }

    if (scene.id === "06-architecture-close") {
      await page.setContent(slide(
        "A production-shaped Firebase architecture",
        "Bounded AI help around deterministic Arabic learning.",
        [
          { text: "React + TypeScript · Firebase Hosting" },
          { text: "Firebase Auth + Firestore + App Check" },
          { text: "Firebase AI Logic · explicit inference source" },
          { text: "Cloud Run + PostgreSQL reviewed Dictionary" },
        ],
        "#2f7567",
      ));
      await sleep(13500);
      await page.goto("https://github.com/RafalW3bCraft/sofer", { waitUntil: "domcontentloaded" });
      await sleep(9000);
      await page.setContent(slide(
        "Try Sofer",
        "The live app, public source, tests, evidence ledger, and disclosure are ready for review.",
        [
          { text: "aisofer.tech", className: "code" },
          { text: "github.com/RafalW3bCraft/sofer", className: "code" },
          { text: "Three trusted lessons · nine drafts clearly excluded" },
          { text: "MIT licensed · existing work disclosed" },
        ],
        "#c66a3d",
      ));
      await sleep(11000);
    }

    const remaining = scene.duration * 1000 + 1200 - (Date.now() - started);
    if (remaining > 0) await sleep(remaining);
    const video = page.video();
    await context.close();
    const recorded = await video.path();
    await rename(recorded, path.join(output, `${scene.id}.webm`));
    console.log(`recorded ${scene.id}`);
  }
} finally {
  await browser.close();
}
