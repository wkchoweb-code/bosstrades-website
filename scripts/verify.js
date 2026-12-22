#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const requiredFiles = [
  "index.html",
  "styles.css",
  "script.js",
  "images/vending-machine.jpg",
];

const forbiddenTerms = [
  "Magic Chest",
  "10%",
  "credit card",
  "booster pack",
  "singles",
];

const extraForbidden = [
  "debit card",
  "tap-to-pay",
  "cashless",
];

const accessKey = "620fea2a-26b1-4fc6-9c00-75704499a381";
const errors = [];

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

function exists(relPath) {
  return fs.existsSync(path.join(root, relPath));
}

for (const file of requiredFiles) {
  if (!exists(file)) {
    errors.push("Missing required file: " + file);
  }
}

if (exists("images/vending-machine.jpg")) {
  const imagePath = path.join(root, "images/vending-machine.jpg");
  const stat = fs.statSync(imagePath);
  const buf = fs.readFileSync(imagePath);
  const isJpeg =
    buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;

  if (stat.size <= 0) {
    errors.push("images/vending-machine.jpg is empty");
  }
  if (!isJpeg) {
    errors.push("images/vending-machine.jpg is not a valid JPEG");
  }
}

const textFiles = ["index.html", "styles.css", "script.js", "README.md", "package.json"].filter(exists);
const combined = textFiles.map(read).join("\n");

if (!combined.includes(accessKey)) {
  errors.push("Web3Forms access key is missing");
}

for (const term of forbiddenTerms.concat(extraForbidden)) {
  const pattern = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  if (pattern.test(combined)) {
    errors.push('Forbidden term found: "' + term + '"');
  }
}

if (exists("index.html")) {
  const html = read("index.html");
  const cardMatch = html.match(/<aside\b[^>]*\bid=["']contact-card["'][^>]*>[\s\S]*?<\/aside>/i);

  if (!cardMatch) {
    errors.push("Contact Details Card (#contact-card) is missing");
  } else {
    const card = cardMatch[0];
    if (!/Won Cho/.test(card)) {
      errors.push("Contact Details Card must include the contact person name");
    }
    if (!/240-320-6450/.test(card) || !/tel:\+12403206450/.test(card)) {
      errors.push("Contact Details Card is missing the required phone number");
    }
    if (!/won\.cho@bosstrades\.net/.test(card) || !/mailto:won\.cho@bosstrades\.net/.test(card)) {
      errors.push("Contact Details Card is missing the required email");
    }
    if (!/Elkridge, MD 21075/.test(card)) {
      errors.push("Contact Details Card is missing the required location");
    }

    const htmlWithoutCard = html.replace(card, "");
    if (/Won Cho/i.test(htmlWithoutCard)) {
      errors.push("Won Cho appears outside the Contact Details Card in index.html");
    }
  }
}

for (const file of ["styles.css", "script.js", "README.md", "package.json"]) {
  if (exists(file) && /Won Cho/i.test(read(file))) {
    errors.push("Won Cho appears outside the Contact Details Card in " + file);
  }
}

if (exists("script.js")) {
  const js = read("script.js");
  if (!js.includes('fetch("https://api.web3forms.com/submit"') && !js.includes("fetch('https://api.web3forms.com/submit'")) {
    errors.push("script.js must submit the form to the Web3Forms API");
  }
  if (!js.includes("New Bosstrades LLC Placement Inquiry")) {
    errors.push("script.js is missing the required form subject");
  }
  if (!js.includes("Bosstrades LLC Website")) {
    errors.push("script.js is missing the required from_name");
  }
}

if (exists("index.html")) {
  const html = read("index.html");
  if (!/name=["']botcheck["']/.test(html) || !/style=["']display:\s*none["']/.test(html)) {
    errors.push("Hidden honeypot checkbox botcheck is missing");
  }
  if (!html.includes("images/vending-machine.jpg")) {
    errors.push("Hero image path images/vending-machine.jpg is missing");
  }
  if (!/<label\b[^>]*\bfor=["']business-address["'][^>]*>[\s\S]*?Business Address/i.test(html)) {
    errors.push("Business Address label is missing");
  }
  if (!/<input\b[^>]*\bid=["']business-address["'][^>]*>/i.test(html)) {
    errors.push("Business Address input #business-address is missing");
  } else {
    const addressInput = html.match(/<input\b[^>]*\bid=["']business-address["'][^>]*>/i)[0];
    if (!/\bname=["']business_address["']/.test(addressInput)) {
      errors.push('Business Address input must use name="business_address"');
    }
    if (!/\brequired\b/.test(addressInput)) {
      errors.push("Business Address input must be required");
    }
    if (!/\bautocomplete=["']street-address["']/.test(addressInput)) {
      errors.push('Business Address input must use autocomplete="street-address"');
    }
    if (!/\bplaceholder=["']123 Main St, Elkridge, MD 21075["']/.test(addressInput)) {
      errors.push("Business Address input is missing the expected placeholder");
    }
  }
  if (/\bname=["']city["']/.test(html) || /\bid=["']city["']/.test(html)) {
    errors.push("City / Area field should be replaced by Business Address");
  }
}

if (exists("script.js")) {
  const js = read("script.js");
  if (!/\bbusiness_address\b/.test(js)) {
    errors.push("script.js must validate and submit business_address");
  }
  if (/\bcity\s*:/.test(js) || /formData\.get\(\s*["']city["']\s*\)/.test(js)) {
    errors.push("script.js should submit business_address instead of city");
  }
}

if (exists("styles.css")) {
  const css = read("styles.css");
  if (!/object-fit:\s*contain/.test(css)) {
    errors.push("styles.css must use object-fit: contain for the machine image");
  }
  if (!/#ffffff/.test(css) && !/#fff\b/.test(css)) {
    errors.push("styles.css is missing white CTA text color");
  }
}

if (errors.length) {
  console.error("Verification failed:");
  for (const error of errors) {
    console.error(" - " + error);
  }
  process.exit(1);
}

console.log("Verification passed.");
console.log("Checked files, JPEG image, Web3Forms key, contact-card isolation, and forbidden terms.");
