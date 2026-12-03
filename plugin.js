const PIPED = [" https://kavin.rocks ", " https://adminforge.de "];
const INVIDIOUS = [" https://jing.rocks ", " https://datura.network "];

export async function search(query) {
const q = String(query?.q || "").trim();
si (!q) devuelve [];
para (const host de PIPED) {
intentar {
const res = await kino.fetch(`${host}/search?q=${encodeURIComponent(q)}&filter=videos`);
const data = await res.json();
const items = (data.items || []).filter((v) => v.url);
si (items.length) {
devolver items.map((v) => {
const id = v.url.split("v=")[1]?.split("&")[0] || v.url.split("/").pop();
return { id, kind: "movie", title: v.title, poster: v.thumbnail, ref: id };
});
}
} atrapar (_) {}
}
para (const host de INVIDIOUS) {
intentar {
const res = await kino.fetch(`${host}/api/v1/search?q=${encodeURIComponent(q)}&type=video`);
const data = await res.json();
Si (Array.isArray(data) && data.length) {
devolver datos.map((v) => ({
id: v.videoId,
tipo: "película",
título: v.título,
cartel: ` https://ytimg.com {v.videoId}/hqdefault.jpg`,
Referencia: v.videoId
}));
}
} atrapar (_) {}
}
devolver [];
}

exportar función asíncrona resolve(ref) {
const id = typeof ref === "string" ? ref : ref?.ref;
para (const host de PIPED) {
intentar {
const res = await kino.fetch(`${host}/streams/${encodeURIComponent(id)}`);
const data = await res.json();
const streams = [];
if (data.hls) streams.push({ url: data.hls, label: "Auto (HLS)" });
para (const s de data.videoStreams || []) {
if (!s.videoOnly && s.url) streams.push({ url: s.url, label: s.quality || "MP4" });
}
Si (streams.length) devuelve { streams };
} atrapar (_) {}
}
para (const host de INVIDIOUS) {
intentar {
const res = await kino.fetch(`${host}/api/v1/videos/${encodeURIComponent(id)}`);
const data = await res.json();
const streams = (data.formatStreams || [])
.filter((s) => s.url)
.map((s) => ({ url: s.url, label: s.qualityLabel || "MP4" }));
Si (streams.length) devuelve { streams };
} atrapar (_) {}
}
throw kino.error("not_found", "No se pudo obtener el video");
}
