unction mapPiped(items) {
  return items.filter(function (v) { return v && v.url; }).map(function (v) {
    var parts = v.url.split("v=");
    var id = parts[1] ? parts[1].split("&")[0] : v.url.split("/").pop();
    return { id: id, kind: "movie", title: v.title, poster: v.thumbnail, ref: id };
  });
}

function mapInvidious(data) {
  return data.map(function (v) {
    return { id: v.videoId, kind: "movie", title: v.title, poster: "https://ytimg.com" + v.videoId + "/hqdefault.jpg", ref: v.videoId };
  });
}

export async function catalog(req) {
  var q = String((req && req.search) || "").trim();
  if (q) return search({ q: q });
  var piped = ["https://kavin.rocks", "https://adminforge.de"];
  for (var i = 0; i < piped.length; i++) {
    try {
      var res = await kino.fetch(piped[i] + "/trending?region=ES");
      var data = await res.json();
      var items = Array.isArray(data) ? data : (data.items || []);
      if (items.length) return mapPiped(items);
    } catch (e) {}
  }
  var inv = ["https://jing.rocks", "https://datura.network"];
  for (var j = 0; j < inv.length; j++) {
    try {
      var res2 = await kino.fetch(inv[j] + "/api/v1/trending?region=ES");
      var data2 = await res2.json();
      if (Array.isArray(data2) && data2.length) return mapInvidious(data2);
    } catch (e) {}
  }
  return [];
}

export async function search(query) {
  var q = String((query && query.q) || "").trim();
  if (!q) return [];
  var piped = ["https://kavin.rocks", "https://adminforge.de"];
  for (var i = 0; i < piped.length; i++) {
    try {
      var res = await kino.fetch(piped[i] + "/search?q=" + encodeURIComponent(q) + "&filter=videos");
      var data = await res.json();
      var items = data.items || [];
      if (items.length) return mapPiped(items);
    } catch (e) {}
  }
  var inv = ["https://jing.rocks", "https://datura.network"];
  for (var j = 0; j < inv.length; j++) {
    try {
      var res2 = await kino.fetch(inv[j] + "/api/v1/search?q=" + encodeURIComponent(q) + "&type=video");
      var data2 = await res2.json();
      if (Array.isArray(data2) && data2.length) return mapInvidious(data2);
    } catch (e) {}
  }
  return [];
}

export async function resolve(ref) {
  var id = typeof ref === "string" ? ref : (ref && ref.ref);
  var piped = ["https://kavin.rocks", "https://adminforge.de"];
  for (var i = 0; i < piped.length; i++) {
    try {
      var res = await kino.fetch(piped[i] + "/streams/" + encodeURIComponent(id));
      var data = await res.json();
      var streams = [];
      if (data.hls) streams.push({ url: data.hls, label: "Auto (HLS)" });
      var list = data.videoStreams || [];
      for (var k = 0; k < list.length; k++) {
        if (!list[k].videoOnly && list[k].url) streams.push({ url: list[k].url, label: list[k].quality || "MP4" });
      }
      if (streams.length) return { streams: streams };
    } catch (e) {}
  }
  var inv = ["https://jing.rocks", "https://datura.network"];
  for (var j = 0; j < inv.length; j++) {
    try {
      var res2 = await kino.fetch(inv[j] + "/api/v1/videos/" + encodeURIComponent(id));
      var data2 = await res2.json();
      var streams2 = (data2.formatStreams || []).filter(function (s) { return s && s.url; }).map(function (s) {
        return { url: s.url, label: s.qualityLabel || "MP4" };
      });
      if (streams2.length) return { streams: streams2 };
    } catch (e) {}
  }
  throw kino.error("not_found", "No se pudo obtener el video");
}
