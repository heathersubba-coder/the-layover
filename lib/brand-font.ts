/** Loads Bodoni Moda for generated images (link preview, app icons). Falls back to no custom font on failure. */
export async function loadBodoni(weight: 500 | 600 = 600) {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@${weight}`,
      // an old UA makes Google return TTF, which ImageResponse requires
      { headers: { "User-Agent": "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1" } }
    ).then((r) => r.text());
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return [];
    const data = await fetch(url).then((r) => r.arrayBuffer());
    return [{ name: "Bodoni Moda", data, weight, style: "normal" as const }];
  } catch {
    return [];
  }
}
