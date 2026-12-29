import { copyFileSync, existsSync } from "node:fs";

const indexFile = "dist/index.html";
const notFoundFile = "dist/404.html";

if (existsSync(indexFile)) {
  copyFileSync(indexFile, notFoundFile);
  console.log("404.html created successfully!");
} else {
  throw new Error("dist/index.html not found!");
}