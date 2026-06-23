// smoke-stab-C.mjs — load stab-C in headless Chromium, collect console/page errors.
// Responsibilities: open the app, wait for boot, report every console error + pageerror.
import { chromium } from "playwright-core";

const URL = process.env.URL || "http://localhost:8813/";
const errs = [];
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });
page.on("pageerror", e => errs.push("pageerror: " + e.message));
page.on("requestfailed", r => errs.push("requestfailed: " + r.url() + " " + (r.failure()?.errorText || "")));
await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
console.log(JSON.stringify({ url: URL, errors: errs }, null, 2));
await browser.close();
