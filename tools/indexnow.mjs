// Tell IndexNow engines (Bing, Yandex, Naver...) about every sitemap URL. Run after a deploy: node tools/indexnow.mjs
const host = "playnobucksgiven.com", key = "c4ca235abf2307a66922e4bb21864bd4";
const xml = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>(.+?)<\/loc>/g)].map(m => m[1]);
const r = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(r.status, r.statusText, urlList.length, "urls");
