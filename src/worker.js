const UP = "https://api.ecoledirecte.com";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36";
const j = (o, s = 400) =>
  new Response(JSON.stringify(o), {
    status: s,
    headers: { "Content-Type": "application/json" },
  });

async function proxy(request, u) {
  const path = u.pathname.slice(4); // retire "/api"
  if (!path.startsWith("/v3/") || path.includes(".."))
    return j({ code: 400, message: "Chemin refusé" });
  const o = request.headers.get("Origin");
  if (o && o !== u.origin)
    return j({ code: 403, message: "Origine refusée" }, 403);
  if (!["GET", "POST"].includes(request.method))
    return j({ code: 405, message: "Méthode refusée" }, 405);

  const h = new Headers({
    "User-Agent": UA,
    Accept: "application/json, text/plain, */*",
    Origin: "https://www.ecoledirecte.com",
    Referer: "https://www.ecoledirecte.com/",
  });
  const tk = request.headers.get("X-Token"),
    gtk = request.headers.get("X-Gtk");
  if (tk) h.set("X-Token", tk);
  if (gtk) {
    h.set("X-Gtk", gtk);
    h.set("Cookie", "GTK=" + gtk);
  }
  const post = request.method === "POST";
  if (post) h.set("Content-Type", "application/x-www-form-urlencoded");

  let res;
  try {
    res = await fetch(UP + path + u.search, {
      method: request.method,
      headers: h,
      body: post ? await request.text() : undefined,
    });
  } catch {
    return j({ code: 502, message: "École Directe injoignable" }, 502);
  }

  const out = new Headers({
    "Content-Type": res.headers.get("Content-Type") || "application/json",
    "Cache-Control": "no-store",
  });
  const xt = res.headers.get("X-Token");
  if (xt) out.set("X-Token", xt);
  const ck = res.headers.getSetCookie
    ? res.headers.getSetCookie()
    : [res.headers.get("Set-Cookie") || ""];
  for (const c of ck) {
    const m = /(?:^|[\s,])GTK=([^;]+)/.exec(c);
    if (m) {
      out.set("X-Gtk", m[1]);
      break;
    }
  }
  return new Response(res.body, { status: res.status, headers: out });
}

export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    if (u.pathname.startsWith("/api/")) return proxy(request, u);
    return env.ASSETS.fetch(request);
  },
};
