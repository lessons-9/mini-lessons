const version = "uroki-mini-offline-36";
const root = new URL("./", self.location.href);
const files = [
  "./", "./index.html", "./style.css", "./lesson.js", "./chinese.js",
  "./english.js", "./cloud.js", "./cloud-config.js", "./reports.js", "./teaching.js", "./ranking.js", "./topic-scoring.js",
  "./guided.js", "./chinese-plan.js", "./english-plan.js", "./fonts/Onest.ttf",
  "./flow.css", "./welcome.js", "./visuals.js", "./art/guide.webp",
  "./art/chinese-home.webp", "./art/english-pencils.webp", "./art/chinese-actions.webp",
  "./art/chinese-objects.webp", "./art/associations.webp", "./art/first-words.webp",
  "./glosses.js", "./comparison-visuals.js", "./art/blue-ruler.webp", "./art/green-ruler.webp",
  "./art/blue-pencil.webp", "./art/green-pencil.webp", "./art/orange-pencil.webp",
  "./art/english-adjective-scenes.webp", "./art/english-comparison-scenes.webp",
  "./art/english-height-scenes.webp",
  "./art/game.webp", "./art/pizza.webp", "./art/book.webp", "./art/tree.webp",
  "./review-visuals.js", "./art/reviewer-a.webp", "./art/reviewer-b.webp", "./art/reviewer-c.webp",
  "./appearance-visuals.js", "./art/appearance-alex.webp", "./art/appearance-mia.webp",
  "./art/appearance-leo.webp", "./art/appearance-sam.webp", "./art/appearance-prince.webp",
  "./art/hair-wavy.webp", "./art/hair-straight.webp", "./art/hair-curly.webp", "./art/hair-dark.webp",
  "./art/hair-light.webp", "./art/hair-short.webp", "./art/eyes-light.webp",
  "./art/book-thin.webp", "./art/book-medium.webp", "./art/book-thick.webp",
  "./audio-lessons.js", "./recordings.js",
  "./english-integrated-audio.js", "./chinese-integrated-audio.js",
  "./audio/en-integrated-spelling.mp3", "./audio/en-integrated-long-words.mp3",
  "./audio/en-integrated-good-bad.mp3", "./audio/en-integrated-review.mp3",
  "./audio/zh-integrated-basics.mp3", "./audio/zh-integrated-locations.mp3",
  "./audio/zh-integrated-everyday.mp3", "./audio/zh-integrated-actions.mp3",
  "./audio/zh-integrated-weekdays.mp3", "./audio/zh-integrated-time.mp3",
  "./audio/zh-integrated-cafe.mp3", "./audio/zh-integrated-flags.mp3", "./audio/zh-integrated-review.mp3",
  "./audio/en-green-pencil.mp3", "./audio/en-curly-hair.mp3",
  "./audio/en-tallest-tree.mp3", "./audio/en-better-game.mp3",
  "./audio/zh-mum-tea.mp3", "./audio/zh-dad-saturday.mp3",
  "./audio/zh-friday-school.mp3", "./audio/zh-tea-after-food.mp3",
  "./chinese-glosses.js", "./art/chinese-school-characters.webp",
  "./art/chinese-everyday-v4.webp", "./art/chinese-places-v2.webp", "./art/chinese-cafe-v2.webp",
  "./art/chinese-rice.webp", "./art/chinese-noodles.webp",
  "./feedback.js", "./celebration.js", "./celebration.css",
  "./microphone.css",
  "./art/chinese-mnemonic-shu.webp", "./art/chinese-mnemonic-above.webp",
  "./art/chinese-mnemonic-below.webp", "./art/chinese-mnemonic-book.webp",
  "./art/chinese-object-mnemonics.webp",
  "./art/chinese-count-apple.webp", "./color-flags.js",
  "./art/chinese-family-v3.webp", "./art/chinese-nature-colors.webp",
  "./art/chinese-practice-scenes.webp", "./art/chinese-practice-details.webp",
  "./russian-chinese-glosses.js", "./russian-english-speaking.js", "./chinese-early-audio.js",
  "./audio/zh-early-tea.mp3", "./audio/zh-early-book.mp3",
  "./audio/zh-early-dog-below.mp3", "./audio/zh-early-teacher-school.mp3",
  "./audio/en-us-green-pencil.mp3", "./audio/en-us-curly-hair.mp3",
  "./audio/en-us-longest-pencil.mp3", "./audio/en-us-echo-ruler.mp3",
  "./audio/en-us-echo-book.mp3", "./audio/en-us-appearance-echo-text.mp3",
  "./audio/en-us-appearance-echo-audio.mp3", "./audio/en-us-appearance-translate.mp3",
  "./audio/zh-saturday-home-study.mp3", "./audio/zh-echo-monday-school.mp3",
  "./audio/zh-echo-wednesday-home.mp3", "./audio/zh-actions-echo-text.mp3",
  "./audio/zh-actions-echo-audio.mp3", "./audio/zh-actions-translate.mp3",
];
const supported = new Set(files.map(path => new URL(path, root).href));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files.map(path => new URL(path, root).href))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("uroki-mini-offline-") && name !== version).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  if (!supported.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    const imageRequest = request.destination === "image";
    if (imageRequest) {
      const image = await cache.match(url.href);
      if (image?.headers.get("content-type")?.startsWith("image/")) return image;
    }
    try {
      const response = await fetch(request);
      if (response.ok && (!imageRequest || response.headers.get("content-type")?.startsWith("image/"))) {
        await cache.put(url.href, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      const cached = await cache.match(url.href);
      if (cached && !imageRequest) return cached;
      throw error;
    }
  })());
});
