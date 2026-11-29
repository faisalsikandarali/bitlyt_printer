const { spawn } = require("child_process");
const electronPath = require("./node_modules/electron");

// Delete ELECTRON_RUN_AS_NODE so Electron runs as a real GUI desktop app
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const args = process.argv.slice(2);
if (args.length === 0) {
  args.push(".");
}

const child = spawn(electronPath, args, {
  env,
  stdio: "inherit",
  windowsHide: false,
});

child.on("close", (code) => {
  process.exit(code || 0);
});

child.on("error", (err) => {
  console.error("Failed to launch electron:", err);
  process.exit(1);
});
