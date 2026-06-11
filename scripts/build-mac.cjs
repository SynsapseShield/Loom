const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const projectRoot = path.join(__dirname, "..");
const temporaryOutput = path.join(os.tmpdir(), "loom-mac-build");
const finalOutput = path.join(projectRoot, "release");
const builder = path.join(projectRoot, "node_modules", ".bin", "electron-builder");
const directoryOnly = process.argv.includes("--dir");

fs.rmSync(temporaryOutput, { recursive: true, force: true });

const args = ["--mac"];
if (directoryOnly) args.push("--dir");
args.push(`--config.directories.output=${temporaryOutput}`);

const result = spawnSync(builder, args, {
  cwd: projectRoot,
  stdio: "inherit"
});

if (result.status !== 0) {
  process.exit(result.status || 1);
}

fs.rmSync(finalOutput, { recursive: true, force: true });
fs.cpSync(temporaryOutput, finalOutput, { recursive: true });

console.log(`macOS artifacts copied to ${finalOutput}`);
