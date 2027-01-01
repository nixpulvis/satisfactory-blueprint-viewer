// Takes the pictures of the README again, from the built demo page and its API page: npm run build:demo && node tools/pictures.mjs
import fs from "node:fs";
import path from "node:path";
import { folder, launch, open } from "./browser.mjs";

const site = path.resolve("site"),
  out = path.resolve("docs/pictures");
fs.mkdirSync(out, { recursive: true });

/** page is a page of the site, view is the element with the model, press are buttons to press first, and zoom is how far to turn the mouse wheel. */
const PICTURES = [
  { name: "factory", page: "index.html", view: "#view", press: ["3. Add a miner"], zoom: 3, width: 1280, height: 640 },
  { name: "stack", page: "api.html", view: "#stack .view", width: 640, height: 480 },
  { name: "belt", page: "api.html", view: "#join .view", zoom: 2, width: 640, height: 480 },
];

const browser = await launch();
for (const { name, page: file, view, press = [], zoom = 0, width, height } of PICTURES) {
  const { page, close } = await open(browser, folder(site), { address: `http://site.test/${file}`, width, height, deviceScaleFactor: 2, colorScheme: "dark" });
  for (const label of press) await page.getByRole("button", { name: label }).click({ timeout: 5000 });
  const box = page.locator(view);
  await box.scrollIntoViewIfNeeded();
  // The model fills the picture.
  await box.evaluate((e) => (e.style.cssText += ";position:fixed;inset:0;width:100vw;height:100vh;max-height:none;z-index:99;border:0;border-radius:0"));
  await page.waitForSelector(`${view} canvas`);
  await page.mouse.move(width / 2, height / 2);
  for (let i = 0; i < zoom; i++) await page.mouse.wheel(0, -100);
  await page.mouse.move(0, 0); // else it points at a building, which shows its name
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  await close();
}
await browser.close();
