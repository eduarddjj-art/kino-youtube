const PIPED = [" https://kavin.rocks ", " https://adminforge.de "];
const INVIDIOUS = [" https://jing.rocks ", " https://datura.network "];

exportar función asíncrona catálogo(req) {
const q = String((req && req.search) || "").trim();
si (q) devolver búsqueda({ q: q });
para (const host de PIPED) {
intentar {
const res = await kino.fetch(host + "/trending?region=ES");
const data = await res.json();
const items = (Array.isArray(data) ? data : (data.items || [])).filter(function (v) { return v && v.url; });
si (items.length) {
devolver items.map(function (v) {
const parts = v.url.split("v=");
const id = parts[1] ? parts[1].split("&")[0] : v.url.split("/").pop();
return { id: id, kind: "movie", title: v.title, poster: v.thumbnail, ref: id };
});
}
} capturar (e) {}
}
para (const host de INVIDIOUS) {
intentar {
const res = await kino.fetch(host + "/api/v1/trending?region=ES");
const data = await res.json();
Si (Array.isArray(data) && data.length) {
devolver datos.map(función (v) {
devolver {
id: v.videoId,
tipo: "película",
título: v.título,
cartel: " https://ytimg.com " + v.videoId + "/hqdefault.jpg",
Referencia: v.videoId
};
});
}
} capturar (e) {}
}
devolver [];
}

export async function search(query) {
const q = String((query && query.q) || "").trim();
si (!q) devuelve [];
para (const host de PIPED) {
intentar {
const res = await kino.fetch(host + "/search?q=" + encodeURIComponent(q) + "&filter=videos");
const data = await res.json();
const items = (data.items || []).filter(function (v) { return v && v.url; });
si (items.length) {
devolver items.map(function (v) {
const parts = v.url.split("v=");
const id = parts[1] ? parts[1].split("&")[0] : v.url.split("/").pop();
return { id: id, kind: "movie", title: v.title, poster: v.thumbnail, ref: id };
});
}
} capturar (e) {}
}
para (const host de INVIDIOUS) {
intentar {
const res = await kino.fetch(host + "/api/v1/search?q=" + encodeURIComponent(q) + "&type=video");
const data = await res.json();
Si (Array.isArray(data) && data.length) {
devolver datos.map(función (v) {
devolver {
id: v.videoId,
tipo: "película",
título: v.título,
cartel: " https://ytimg.com " + v.videoId + "/hqdefault.jpg",
Referencia: v.videoId
};
});
}
} capturar (e) {}
}
devolver [];
}

exportar función asíncrona resolve(ref) {
const id = typeof ref === "string" ? ref : (ref && ref.ref);
para (const host de PIPED) {
intentar {
const res = await kino.fetch(host + "/streams/" + encodeURIComponent(id));
const data = await res.json();
const streams = [];
if (data.hls) streams.push({ url: data.hls, label: "Auto (HLS)" });
const lista = datos.videoStreams || [];
para (constante s de lista) {
if (!s.videoOnly && s.url) streams.push({ url: s.url, label: s.quality || "MP4" });
}
Si (streams.length) devuelve { streams: streams };
} capturar (e) {}
}
para (const host de INVIDIOUS) {
intentar {
const res = await kino.fetch(host + "/api/v1/videos/" + encodeURIComponent(id));
const data = await res.json();
const streams = (data.formatStreams || [])
.filter(function (s) { return s && s.url; })
.map(function (s) { return { url: s.url, label: s.qualityLabel || "MP4" }; });
Si (streams.length) devuelve { streams: streams };
} capturar (e) {}
}
throw kino.error("not_found", "No se pudo obtener el video");
}
