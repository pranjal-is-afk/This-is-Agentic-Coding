import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outPath = path.join(rootDir, "src", "data", "git-log.json");

function main() {
  let raw = "";
  try {
    raw = execFileSync(
      "git",
      ["log", "--format=%h%x00%as%x00%s"],
      {
        cwd: rootDir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }
    );
  } catch {
    if (existsSync(outPath)) {
      console.warn(
        "git log unavailable; keeping existing src/data/git-log.json"
      );
      return;
    }
    throw new Error("git log unavailable and no committed git-log.json found");
  }

  const commits = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [hash, date, ...subjectParts] = line.split("\0");
      return {
        hash: (hash ?? "").trim(),
        date: (date ?? "").trim(),
        subject: subjectParts.join(" ").trim(),
      };
    })
    .filter((entry) => entry.hash && entry.date && entry.subject);

  const payload = {
    count: commits.length,
    commits,
  };

  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`Wrote ${commits.length} commits to src/data/git-log.json`);
}

main();
