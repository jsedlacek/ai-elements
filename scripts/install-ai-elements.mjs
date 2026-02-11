import fs from "node:fs/promises";
import path from "node:path";

const components = ["conversation", "message", "prompt-input", "attachments"];
const baseUrl = "https://elements.ai-sdk.dev/api/registry";

const ensureDir = async (filePath) => {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
};

for (const name of components) {
  const res = await fetch(`${baseUrl}/${name}.json`);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${name}: ${res.status}`);
  }
  const data = await res.json();
  for (const file of data.files ?? []) {
    const target = path.join(process.cwd(), "src", file.target);
    await ensureDir(target);
    await fs.writeFile(target, file.content, "utf8");
    console.log(`Wrote ${target}`);
  }
}
