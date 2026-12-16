import { copyFile, mkdir, readdir } from "node:fs/promises";
import { dirname, extname, join, relative } from "node:path";

const assetExtensions = new Set([
	".css",
	".eot",
	".html",
	".jpg",
	".json",
	".png",
	".svg",
	".ttf",
	".woff",
	".woff2",
]);

const sourceRoot = "src";
const outputRoot = "dist";

async function collectAssets(directory) {
	const entries = await readdir(directory, { withFileTypes: true });
	const assets = [];

	for (const entry of entries) {
		const entryPath = join(directory, entry.name);
		if (entry.isDirectory()) {
			assets.push(...(await collectAssets(entryPath)));
		} else if (assetExtensions.has(extname(entry.name))) {
			assets.push(entryPath);
		}
	}

	return assets;
}

const assets = await collectAssets(sourceRoot);

await Promise.all(
	assets.map(async (asset) => {
		const target = join(outputRoot, relative(sourceRoot, asset));
		await mkdir(dirname(target), { recursive: true });
		await copyFile(asset, target);
	}),
);

console.log(`copied ${assets.length} assets to ${outputRoot}/`);
