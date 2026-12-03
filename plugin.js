function extractIds(html) {
  var seen = {};
  var list = [];
  var re = /"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]*?"title":\{"runs":\[\{"text":"([^"]+)"/g;
  var m;
  while ((m = re.exec(html)) !== null) {
    if (!seen[m[1]]) {
      seen[m[1]] = true;
      list.push({
        id: m[1],
        kind: "movie",
        title: m[2].replace(/\\u0026/g, "&").replace(/\\"/g, '"'),
        poster: "https://ytimg.com" + m[1] + "/hqdefault.jpg",
        ref: m[1]
      });
    }
  }
  return list;
}

export async function catalog(req) {
  var q = String((req && req.search) || "").trim();
  return search({ q: q || "musica exitosa" });
}

export async function search(query) {
  var q = String((query && query.q) || "").trim();
  if (!q) return [];
  var res = await kino.fetch("https://youtube.com" + encodeURIComponent(q), {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", "Accept-Language": "es-ES,es;q=0.9" }
  });
  var html = await res.text();
  return extractIds(html);
}

export async function resolve(ref) {
  var id = typeof ref === "string" ? ref : (ref && ref.ref);
  var res = await kino.fetch("https://youtube.com", {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "com.google.android.apps.youtube.vr.oculus/1.56.21 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip" },
    body: JSON.stringify({
      videoId: id,
      context: { client: { clientName: "ANDROID_VR", clientVersion: "1.56.21", deviceMake: "Oculus", deviceModel: "Quest 3", androidSdkVersion: 32, hl: "es", gl: "ES" } }
    })
  });
  var data = await res.json();
  var sd = data.streamingData || {};
  var streams = [];
  if (sd.hlsManifestUrl) streams.push({ url: sd.hlsManifestUrl, label: "Auto (HLS)" });
  var formats = sd.formats || [];
  for (var i = 0; i < formats.length; i++) {
    if (formats[i].url) streams.push({ url: formats[i].url, label: formats[i].qualityLabel || "MP4" });
  }
  if (streams.length) return { streams: streams };
  throw kino.error("not_found", "No se pudo obtener el stream de YouTube");
}
