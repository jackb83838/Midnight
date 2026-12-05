import express from "express";
import { createServer } from "node:http";
import { createBareServer } from "@tomphttp/bare-server-node";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const PORT = process.env.PORT || 8080;

const bare = createBareServer("/bare/");
const app = express();

function pkgDir(pkg) {
  return dirname(require.resolve(pkg));
}

const scramjetPath = pkgDir("@mercuryworkshop/scramjet");
app.use("/scram/", express.static(join(scramjetPath, "dist")));

const bareMuxPath = pkgDir("@mercuryworkshop/bare-as-module3");
app.use("/baremux/", express.static(join(bareMuxPath, "dist")));

const epoxyPath = pkgDir("@mercuryworkshop/epoxy-transport");
app.use("/epoxy/", express.static(join(epoxyPath, "dist")));

const libcurlPath = pkgDir("@mercuryworkshop/libcurl-transport");
app.use("/libcurl/", express.static(join(libcurlPath, "dist")));

// serves index.html from root folder
app.use(express.static(__dirname));

const server = createServer();

server.on("request", (req, res) => {
  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
  } else {
    app(req, res);
  }
});

server.on("upgrade", (req, socket, head) => {
  if (bare.shouldRoute(req)) {
    bare.routeUpgrade(req, socket, head);
  } else {
    socket.end();
  }
});

server.listen(PORT, () => {
  console.log(`Study Hub running on http://localhost:${PORT}`);
});
