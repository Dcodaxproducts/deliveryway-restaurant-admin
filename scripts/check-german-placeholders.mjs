import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const ROOT = process.cwd();
const SOURCE_ROOT = join(ROOT, "src");
const SOURCE_EXTENSIONS = new Set([".js", ".jsx", ".json", ".ts", ".tsx"]);
const ALLOWED_BUSINESS_VALUES = [
  "Pakistan - Asia/Karachi",
  "Asia/Karachi",
  "Asien/Karachi",
];

const forbiddenExamples = [
  ["Pakistan-specific place/country", /\b(?:Pakistan|Pakistani|Karachi|Lahore|Islamabad|Rawalpindi|Faisalabad|Peshawar|Quetta|Multan|Sialkot|Gujranwala|Punjab|Ghauri Town|Gulberg|Bahria|Clifton|Saddar|Shahrah|Jinnah|Iqbal)\b/i],
  ["Pakistan phone prefix", /(?:\+92|0092)\d*/],
  ["Pakistan currency example", /\b(?:PKR|Rs\.?)\s*\d+/i],
  ["non-German address example", /\b(?:Main Street|Main Road|Street 12|Example Street|High Road|Wembley|Alperton|St\. John[’']s Road|Mall Road|Main Boulevard)\b/i],
  ["non-German support phone example", /\+1\s*555\b/],
  ["non-German legal entity example", /DeliveryWays Kitchen LLC/i],
  ["non-German VAT example", /VAT-123456789/i],
];

const requiredLocalizedExamples = {
  en: {
    "branches.streetPlaceholder": "Musterstraße 12",
    "branches.cityPlaceholder": "e.g. Berlin",
    "branches.statePlaceholder": "e.g. Berlin",
    "branches.countryPlaceholder": "e.g. Germany",
    "branches.areaPlaceholder": "e.g. Mitte",
    "branches.latitudePlaceholder": "e.g. 52.5200",
    "branches.longitudePlaceholder": "e.g. 13.4050",
    "legalProfile.legalBusinessNamePlaceholder": "DeliveryWays Kitchen GmbH",
    "legalProfile.taxNumberPlaceholder": "DE123456789",
    "legalProfile.streetPlaceholder": "Musterstraße 12",
    "legalProfile.statePlaceholder": "10115",
    "legalProfile.cityPlaceholder": "Berlin",
    "legalProfile.countryPlaceholder": "Germany",
    "promotions.giftCards.form.titlePlaceholder": "e.g. EUR 100 Gift Card",
    "settings.supportEmailPlaceholder": "support@beispielrestaurant.de",
    "settings.supportPhonePlaceholder": "+49 30 12345678",
    "settings.websitePlaceholder": "https://www.beispielrestaurant.de",
  },
  de: {
    "branches.streetPlaceholder": "Musterstraße 12",
    "branches.cityPlaceholder": "z. B. Berlin",
    "branches.statePlaceholder": "z. B. Berlin",
    "branches.countryPlaceholder": "z. B. Deutschland",
    "branches.areaPlaceholder": "z. B. Mitte",
    "branches.latitudePlaceholder": "z. B. 52.5200",
    "branches.longitudePlaceholder": "z. B. 13.4050",
    "legalProfile.legalBusinessNamePlaceholder": "DeliveryWays Kitchen GmbH",
    "legalProfile.taxNumberPlaceholder": "DE123456789",
    "legalProfile.streetPlaceholder": "Musterstraße 12",
    "legalProfile.statePlaceholder": "10115",
    "legalProfile.cityPlaceholder": "Berlin",
    "legalProfile.countryPlaceholder": "Deutschland",
    "promotions.giftCards.form.titlePlaceholder": "z. B. 100 EUR Geschenkkarte",
    "settings.supportEmailPlaceholder": "support@beispielrestaurant.de",
    "settings.supportPhonePlaceholder": "+49 30 12345678",
    "settings.websitePlaceholder": "https://www.beispielrestaurant.de",
  },
};

async function collectSourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await collectSourceFiles(path)));
    else if (SOURCE_EXTENSIONS.has(extname(entry.name))) files.push(path);
  }
  return files;
}

function flatten(value, prefix = "", output = {}) {
  for (const [key, nestedValue] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (nestedValue && typeof nestedValue === "object" && !Array.isArray(nestedValue)) {
      flatten(nestedValue, path, output);
    } else {
      output[path] = nestedValue;
    }
  }
  return output;
}

const failures = [];
const files = await collectSourceFiles(SOURCE_ROOT);
for (const file of files) {
  const source = await readFile(file, "utf8");
  const normalized = ALLOWED_BUSINESS_VALUES.reduce(
    (value, allowed) => value.replaceAll(allowed, ""),
    source,
  );
  const lines = normalized.split(/\r?\n/);
  for (const [label, pattern] of forbiddenExamples) {
    lines.forEach((line, index) => {
      if (pattern.test(line)) {
        failures.push(`${relative(ROOT, file)}:${index + 1}: ${label}: ${line.trim()}`);
      }
    });
  }
}

let localizedCandidateCount = 0;
for (const [locale, requiredValues] of Object.entries(requiredLocalizedExamples)) {
  const messagePath = join(SOURCE_ROOT, "messages", `${locale}.json`);
  const messages = flatten(JSON.parse(await readFile(messagePath, "utf8")));
  localizedCandidateCount += Object.keys(messages).filter((key) =>
    /placeholder|example|sample|hint|help/i.test(key),
  ).length;
  for (const [key, expected] of Object.entries(requiredValues)) {
    if (messages[key] !== expected) {
      failures.push(
        `src/messages/${locale}.json: ${key} must be ${JSON.stringify(expected)}; received ${JSON.stringify(messages[key])}`,
      );
    }
  }
}

if (failures.length > 0) {
  console.error("German placeholder audit failed:\n" + failures.map((failure) => `- ${failure}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `German placeholder audit passed (${files.length} source files, ${localizedCandidateCount} localized placeholder/example values).`,
  );
}
