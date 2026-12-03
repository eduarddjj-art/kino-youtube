const PIPED = ["https://kavin.rocks", "https://adminforge.de"];
const INVIDIOUS = ["https://jing.rocks", "https://datura.network"];

export async function search(query) {
  const q = String((query && query.q) || "").trim();
  if (!q) return [];
  for (const host of PIPED) {
    try {
      const res = await kino.fetch(host + "/search?q=" + encodeURIComponent(q) + "&filter=videos");
      const data = await res.json();
      const items = (data.items || []).filter(function (v) { return v && v.url; });
      if (items.length) {
        return items.map(function (v) {
          const parts = v.url.split("v=");
          const id = parts[1] ? parts[1].split("&")[0] : v.url.split("/").pop();
          return { id: id, kind: "movie", title: v.title, poster: v.thumbnail, ref: id };
        });
      }
    } catch (e) {}
  }
  for (const host of INVIDIOUS) {
    try {
      const res = await kino.fetch(host + "/api/v1/search?q=" + encodeURIComponent(q) + "&type=video");
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        return data.map(function (v) {
          return {
            id: v.videoId,
            kind: "movie",
            title: v.title,
            poster: "https://i.ytimg.com/vi/" + v.videoId + "/hqdefault.jpg",
            ref: v.videoId
          };
        });
      }
    } catch (e) {}
  }
  return [];
}

export async function resolve(ref) {
  const id = typeof ref === "string" ? ref : (ref && ref.ref);
  for (const host of PIPED) {
    try {
      const res = await kino.fetch(host + "/streams/" + encodeURIComponent(id));
      const data = await res.json();
      const streams = [];
      if (data.hls) streams.push({ url: data.hls, label: "Auto (HLS)" });
      const list = data.videoStreams || [];
      for (const s of list) {
        if (!s.videoOnly && s.url) streams.push({ url: s.url, label: s.quality || "MP4" });
      }
      if (streams.length) return { streams: streams };
    } catch (e) {}
  }
  for (const host of INVIDIOUS) {
    try {
      const res = await kino.fetch(host + "/api/v1/videos/" + encodeURIComponent(id));
      const data = await res.json();
      const streams = (data.formatStreams || [])
        .filter(function (s) { return s && s.url; })
        .map(function (s) { return { url: s.url, label: s.qualityLabel || "MP4" }; });
      if (streams.length) return { streams: streams };
    } catch (e) {}
  }
  throw kino.error("not_found", "No se pudo obtener el video");
}

 
