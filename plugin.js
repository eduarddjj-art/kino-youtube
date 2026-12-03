function mapPiped(items) {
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
  for (var h of PIPED) {
    try {
      var res = await kino.fetch(h + "/trending?region=ES");
      var data = await res.json();
      var items = Array.isArray(data) ? data : (data.items || []);
      if (items.length) return mapPiped(items);
    } catch (e) {}
  }
  for (var h of INVIDIOUS) {
    try {
      var res = await kino.fetch(h + "/api/v1/trending?region=ES");
      var data = await res.json();
      if (Array.isArray(data) && data.length) return mapInvidious(data);
    } catch (e) {}
  }
  return [];
}

export async function search(query) {
  var q = String((query && query.q) || "").trim();
  if (!q) return [];
  for (var h of PIPED) {
    try {
      var res = await kino.fetch(h + "/search?q=" + encodeURIComponent(q) + "&filter=videos");
      var data = await res.json();
      var items = data.items || [];
      if (items.length) return mapPiped(items);
    } catch (e) {}
  }
  for (var h of INVIDIOUS) {
    try {
      var res = await kino.fetch(h + "/api/v1/search?q=" + encodeURIComponent(q) + "&type=video");
      var data = await res.json();
      if (Array.isArray(data) && data.length) return mapInvidious(data);
    } catch (e) {}
  }
  return [];
}

export async function resolve(ref) {
  var id = typeof ref === "string" ? ref : (ref && ref.ref);
  for (var h of PIPED) {
    try {
      var res = await kino.fetch(h + "/streams/" + encodeURIComponent(id));
      var data = await res.json();
      var streams = [];
      if (data.hls) streams.push({ url: data.hls, label: "Auto (HLS)" });
      for (var s of (data.videoStreams || [])) {
        if (!s.videoOnly && s.url) streams.push({ url: s.url, label: s.quality || "MP4" });
      }
      if (streams.length) return { streams: streams };
    } catch (e) {}
  }
  for (var h of INVIDIOUS) {
    try {
      var res = await kino.fetch(h + "/api/v1/videos/" + encodeURIComponent(id));
      var data = await res.json();
      var streams = (data.formatStreams || []).filter(function (s) { return s && s.url; }).map(function (s) {
        return { url: s.url, label: s.qualityLabel || "MP4" };
      });
      if (streams.length) return { streams: streams };
    } catch (e) {}
  }
  throw kino.error("not_found", "No se pudo obtener el video");
}

