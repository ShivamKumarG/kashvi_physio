import app, { assertServerConfiguration } from "../server/index.js";

assertServerConfiguration();

export default function handler(request, response) {
  const route = request.query?.route;
  if (typeof route === "string") {
    const normalizedRoute = route.replace(/^\/+/, "");
    if (!/^[\w/-]+$/.test(normalizedRoute)) {
      response.status(400).json({ error: "Invalid API route." });
      return;
    }

    const query = new URL(request.url, "http://localhost");
    query.searchParams.delete("route");
    request.url = `/api/${normalizedRoute}${query.search}`;
  }

  return app(request, response);
}
