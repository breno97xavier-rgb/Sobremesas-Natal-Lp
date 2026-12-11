import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("./public/", import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};

createServer(async (request, response) => {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  try {
    const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const file = resolve(root, "." + (path === "/" ? "/index.html" : path));
    const local = relative(root, file);
    const type = types[extname(file)];
    if (local.startsWith("..") || isAbsolute(local) || !type) {
      response.writeHead(404).end("Arquivo não encontrado");
      return;
    }
    const content = await readFile(file);
    response.writeHead(200, { "Content-Type": type, "Content-Length": content.length });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch (error) {
    const status = error instanceof URIError ? 400 : error.code === "ENOENT" ? 404 : 500;
    response.writeHead(status).end();
  }
}).listen(Number(process.env.PORT ?? 3000), "0.0.0.0", () => {
  console.log("Prévia da landing page ativa.");
});
