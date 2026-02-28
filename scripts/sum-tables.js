const { chromium } = require("playwright");

const START_SEED = 51;
const END_SEED = 60;
const BASE_URL = "https://sanand0.github.io/tdsdata/js_table/?seed=";

async function sumSeed(page, seed) {
  await page.goto(`${BASE_URL}${seed}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("table");

  const total = await page.$$eval("table", (tables) => {
    const numberPattern = /-?\d+(?:,\d{3})*(?:\.\d+)?/g;
    const parseNums = (text) => (text.match(numberPattern) || []).reduce(
      (acc, value) => acc + Number(value.replace(/,/g, "")),
      0
    );

    return tables.reduce((acc, table) => acc + parseNums(table.innerText), 0);
  });

  return total;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  let grandTotal = 0;
  for (let seed = START_SEED; seed <= END_SEED; seed += 1) {
    const seedTotal = await sumSeed(page, seed);
    grandTotal += seedTotal;
    console.log(`SEED_${seed}_SUM=${seedTotal}`);
  }

  console.log(`TOTAL_SUM=${grandTotal}`);
  await browser.close();
}

main().catch((error) => {
  console.error("SCRAPE_FAILED", error);
  process.exit(1);
});
