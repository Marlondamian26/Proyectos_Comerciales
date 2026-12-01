import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default async function globalSetup() {
  const scriptPath = path.resolve(__dirname, "global-setup-impl.ts");
  execFileSync("npx", ["tsx", scriptPath], { stdio: "inherit" });
};
