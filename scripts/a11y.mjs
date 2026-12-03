// Runs axe-core (WCAG 2.x A/AA) against the built site on the routes that
// render content. Usage: npm run build && npm run a11y
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { preview } from "vite";

const ROUTES = [
  "/leaderboard",
  "/jobs",
  "/account",
  "/account/create-account",
  "/account/forgot-password",
  "/checkout/fod",
  "/shop/success",
  "/shop/cancel",
];

const server = await preview({ preview: { port: 4173, strictPort: true }, build: { outDir: "dist" } });
const base = `http://localhost:${server.config.preview.port}`;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox"],
});

let failures = 0;
for (const route of ROUTES) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(base + route, { waitUntil: "networkidle" });
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  console.log(`${violations.length ? "FAIL" : "ok  "} ${route}`);
  for (const v of violations) {
    failures += 1;
    console.log(`  ${v.id}: ${v.help}`);
    for (const n of v.nodes.slice(0, 3)) console.log(`    ${n.target.join(" ")}`);
  }
  await context.close();
}
await browser.close();
await server.close();
process.exit(failures ? 1 : 0);
