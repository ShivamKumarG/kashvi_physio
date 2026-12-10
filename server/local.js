import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import app, { assertServerConfiguration } from "./index.js";
import { connectDatabase } from "./database.js";

const port = Number(process.env.PORT) || 3001;
const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const distPath = path.join(projectRoot, "dist");
const site = express();

assertServerConfiguration();
await connectDatabase();
site.use(app);
site.use(express.static(distPath));
site.get("*", (request, response, next) => {
  if (request.path.startsWith("/api/")) {
    response.status(404).json({ error: "API endpoint not found." });
    return;
  }
  response.sendFile(path.join(distPath, "index.html"), (error) => {
    if (error) next(error);
  });
});
site.listen(port, () => {
  console.log(`Kashvi Clinic app listening on http://localhost:${port}`);
});
