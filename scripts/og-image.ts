import {readFileSync} from "node:fs";
import {chromium} from "@playwright/test";

// Renders scripts/icons/og.svg to public/og.jpg in Chromium. Fredoka comes from the copy in tests/fixtures/fonts,
// so it needs no network. Run it with `just og-image` after changing the SVG.
const OUT = "public/og.jpg";
const svg = readFileSync("scripts/icons/og.svg", "utf8");
const font = readFileSync("tests/fixtures/fonts/fredoka-700-latin.woff2").toString("base64");
const fontFace = `@font-face{font-family:"Fredoka";font-weight:700;font-display:block;src:url(data:font/woff2;base64,${font}) format("woff2")}`;
const browser = await chromium.launch();
try
{
	const page = await browser.newPage(
		{
			viewport:
			{
				width: 1200,
				height: 630,
			},
		},
	);
	await page.setContent(
		`<style>${fontFace}body{margin:0}svg{display:block}</style>${svg}`,
		{
			waitUntil: "networkidle",
		},
	);
	const loaded = await page.evaluate(async () =>
	{
		const faces = await document.fonts.load('700 40px "Fredoka"', "Frogs");
		return faces.length > 0;
	});
	if (!loaded) throw new Error("Fredoka did not load, so the card would show a fallback font");
	await page.screenshot(
		{
			path: OUT,
			type: "jpeg",
			quality: 85,
		},
	);
	console.log(`wrote ${OUT}`);
}
finally
{
	await browser.close();
}
