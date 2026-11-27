import { readFile, writeFile } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const pack = JSON.parse(
  await readFile(new URL("../../client/src/content/lessons.json", root)),
);
const lessons = pack.lessons.filter((l) => l.reviewStatus !== "draft");
if (
  lessons.length !== 3 ||
  lessons.reduce((n, l) => n + l.sentences.length, 0) !== 7
)
  throw Error("Review trusted-pack changes before updating the Anna bundle.");
const data = JSON.stringify({ version: pack.version, lessons }, null, 2) + "\n";
await writeFile(new URL("bundle/curriculum.json", root), data);
await writeFile(
  new URL("executas/sofer-sentence-coach/curriculum.json", root),
  data,
);
console.log(
  "Packaged original three trusted lessons and seven sentences; IDs unchanged.",
);
