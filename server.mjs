// Proxy + serveur local : node server.mjs  ->  http://localhost:8787
import http from "node:http";
import { readFile } from "node:fs/promises";

const UP = "https://api.ecoledirecte.com";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36";
const PORT = process.env.PORT || 8787;
const send = (res, s, o) => {
  res.writeHead(s, { "Content-Type": "application/json" });
  res.end(JSON.stringify(o));
};

http
  .createServer(async (req, res) => {
    const u = new URL(req.url, "http://" + req.headers.host);
    if (!u.pathname.startsWith("/api/")) {
      try {
        const html = await readFile(
          new URL("./public/index.html", import.meta.url),
        );
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        });
        return res.end(html);
      } catch {
        return send(res, 404, { message: "public/index.html introuvable" });
      }
    }
    const path = u.pathname.slice(4);
    if (!path.startsWith("/v3/") || path.includes(".."))
      return send(res, 400, { code: 400, message: "Chemin refusé" });
    const o = req.headers.origin;
    if (o && new URL(o).host !== req.headers.host)
      return send(res, 403, { code: 403, message: "Origine refusée" });
    if (!["GET", "POST"].includes(req.method))
      return send(res, 405, { code: 405, message: "Méthode refusée" });

    const hd = (n) => req.headers[n];
    const h = { "User-Agent": UA, Accept: "application/json, text/plain, */*" };
    if (hd("x-token")) h["X-Token"] = hd("x-token");
    if (hd("2fa-token")) h["2FA-Token"] = hd("2fa-token");
    if (hd("x-gtk")) h["X-Gtk"] = hd("x-gtk");
    if (hd("x-cookies")) h.Cookie = hd("x-cookies");
    let body;
    if (req.method === "POST") {
      h["Content-Type"] = "application/x-www-form-urlencoded";
      const c = [];
      for await (const x of req) c.push(x);
      body = Buffer.concat(c);
    }
    try {
      const r = await fetch(UP + path + u.search, {
        method: req.method,
        headers: h,
        body,
      });
      const out = {
        "Content-Type": r.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
      };
      for (const n of ["x-token", "2fa-token"]) {
        const v = r.headers.get(n);
        if (v) out[n] = v;
      }

      const ck = r.headers
        .getSetCookie()
        .map((c) => c.split(";")[0].trim())
        .filter((c) => c.includes("="));

      if (ck.length) {
        out["x-cookies"] = ck.join("; ");

        // Le X-Gtk doit correspondre à la valeur du cookie GTK.
        const gtkCookie = ck.find((c) => /^GTK=/i.test(c));

        if (gtkCookie) {
          out["x-gtk"] = gtkCookie.slice(4);
        }
      }
      res.writeHead(r.status, out);
      res.end(Buffer.from(await r.arrayBuffer()));
    } catch {
      send(res, 502, { code: 502, message: "École Directe injoignable" });
    }
  })

  .listen(PORT, "0.0.0.0", () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
  });
