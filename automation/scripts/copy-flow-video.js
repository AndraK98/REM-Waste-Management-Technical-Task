const fs = require("fs");
const path = require("path");

const testResultsDir = path.join(__dirname, "..", "test-results");
const evidenceDir = path.join(__dirname, "..", "..", "evidence");
const dest = path.join(evidenceDir, "flow-video.webm");

function findLatestVideo(dir) {
  let latest = { mtime: 0, path: null };
  if (!fs.existsSync(dir)) return null;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      const v = path.join(full, "video.webm");
      if (fs.existsSync(v)) {
        const m = fs.statSync(v).mtimeMs;
        if (m > latest.mtime) latest = { mtime: m, path: v };
      }
      const nested = findLatestVideo(full);
      if (nested && nested.mtime > latest.mtime) latest = nested;
    }
  }
  return latest.path;
}

const videoPath = findLatestVideo(testResultsDir);
if (videoPath && fs.existsSync(videoPath)) {
  if (!fs.existsSync(evidenceDir)) fs.mkdirSync(evidenceDir, { recursive: true });
  fs.copyFileSync(videoPath, dest);
  console.log("Flow video copied to evidence/flow-video.webm");
} else {
  console.warn("No video found in test-results. Run: npx playwright test tests/flow-video.spec.ts");
  process.exit(1);
}
