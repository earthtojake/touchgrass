import path from "path";
import puppeteer from "puppeteer";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper function to wait
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function exportPreview() {
  // Launch browser
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    // Create a new page
    const page = await browser.newPage();

    // Set viewport to 1200x630
    await page.setViewport({
      width: 1200,
      height: 630,
      deviceScaleFactor: 1,
    });

    // Navigate to the preview page
    // You'll need to start your dev server first: npm run dev
    await page.goto("http://localhost:3000/preview", {
      waitUntil: "networkidle0",
    });

    // Wait a bit for any animations or fonts to load
    await wait(2000);

    // Take screenshot
    const outputPath = path.join(__dirname, "..", "public", "touchgrass.png");
    await page.screenshot({
      path: outputPath,
      type: "png",
      fullPage: false,
    });

    console.log(`Preview exported successfully to: ${outputPath}`);
  } catch (error) {
    console.error("Error exporting preview:", error);
  } finally {
    // Close browser
    await browser.close();
  }
}

// Run the export function
exportPreview().catch(console.error);
