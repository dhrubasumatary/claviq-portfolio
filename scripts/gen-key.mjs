// Writes public/key.svg from lib/key.ts. Run: node --experimental-strip-types scripts/gen-key.mjs
import { writeFileSync } from "node:fs";
import { keySvg } from "../lib/key.ts";

writeFileSync(new URL("../public/key.svg", import.meta.url), keySvg());
console.log("wrote public/key.svg");
