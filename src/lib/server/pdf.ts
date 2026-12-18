import fs from "node:fs";
import type { Browser } from "playwright-core";
import type { CvDocument } from "@/types/cv";

const CHROME_CANDIDATES = [
  process.env.CHROME_EXECUTABLE_PATH,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  // Windows
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  // macOS
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  // Linux
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter((p): p is string => Boolean(p));

export function findBrowserExecutable(): string | null {
  for (const candidate of CHROME_CANDIDATES) {
    try {
      if (fs.existsSync(candidate)) return candidate;
    } catch {}
  }
  return null;
}

const globalForBrowser = globalThis as unknown as {
  __cvoraBrowser?: Browser;
  __cvoraBrowserLaunching?: Promise<Browser>;
};

async function getBrowser(): Promise<Browser> {
  if (globalForBrowser.__cvoraBrowser && globalForBrowser.__cvoraBrowser.isConnected()) {
    return globalForBrowser.__cvoraBrowser;
  }
  if (globalForBrowser.__cvoraBrowserLaunching) {
    return globalForBrowser.__cvoraBrowserLaunching;
  }

  const executablePath = findBrowserExecutable();
  if (!executablePath) {
    throw new Error("BROWSER_NOT_FOUND");
  }

  globalForBrowser.__cvoraBrowserLaunching = (async () => {
    const { chromium } = await import("playwright-core");
    const browser = await chromium.launch({
      executablePath,
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--font-render-hinting=none",
      ],
    });
    browser.on("disconnected", () => {
      globalForBrowser.__cvoraBrowser = undefined;
    });
    globalForBrowser.__cvoraBrowser = browser;
    globalForBrowser.__cvoraBrowserLaunching = undefined;
    return browser;
  })();

  return globalForBrowser.__cvoraBrowserLaunching;
}

export async function generateCvPdfBuffer(
  cv: CvDocument,
  baseOrigin: string
): Promise<Buffer> {
  const browser = await getBrowser();
  const context = await browser.newContext({
    viewport: { width: 794, height: 1123 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  try {
    // Inject the exact CV payload cleanly into the page before scripts run
    await page.addInitScript((payload: CvDocument) => {
      (window as unknown as { __CVORA_PRINT_DATA__?: CvDocument }).__CVORA_PRINT_DATA__ = payload;
    }, cv);

    const targetUrl = `${baseOrigin.replace(/\/$/, "")}/print?mode=pdf`;
    await page.goto(targetUrl, { waitUntil: "networkidle", timeout: 25000 });
    await page.waitForSelector('[data-cvora-print-ready="true"]', { timeout: 15000 });
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    });
    await page.emulateMedia({ media: "print" });

    const pdfBytes = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: "0mm",
        right: "0mm",
        bottom: "0mm",
        left: "0mm",
      },
    });
    return Buffer.from(pdfBytes);
  } finally {
    await context.close();
  }
}
