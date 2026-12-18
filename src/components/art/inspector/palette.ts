export type Swatch = { hex: string; rgb: [number, number, number]; share: number };

const toHex = ([r, g, b]: [number, number, number]) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

const distance = (a: [number, number, number], b: [number, number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export function readable(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? "#1F1B16" : "#FBF8F2";
}

export function describe([r, g, b]: [number, number, number]) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 510;
  const chroma = (max - min) / 255;
  if (chroma < 0.035) return light > 0.85 ? "Paper white" : light > 0.6 ? "Soft grey" : light > 0.3 ? "Stone grey" : "Ink black";
  let hue = 0;
  if (max === r) hue = ((g - b) / (max - min)) % 6;
  else if (max === g) hue = (b - r) / (max - min) + 2;
  else hue = (r - g) / (max - min) + 4;
  hue = (hue * 60 + 360) % 360;
  if (light > 0.8 && chroma < 0.25) return hue >= 15 && hue < 75 ? "Cream" : "Mist";
  const tone = light > 0.72 ? "Pale " : light > 0.6 ? "Light " : light > 0.47 ? "Soft " : light < 0.3 ? "Deep " : "";
  const name =
    hue < 15 || hue >= 345 ? "red" : hue < 40 ? (light < 0.45 ? "umber" : "terracotta") : hue < 65 ? "ochre" : hue < 90 ? "olive" : hue < 160 ? "green" : hue < 200 ? "teal" : hue < 250 ? "blue" : hue < 290 ? "indigo" : "rose";
  return `${tone}${name}${chroma < 0.14 ? " grey" : ""}`.replace(/^./, (c) => c.toUpperCase());
}

export function mix(hex: string, toward: string, amount: number) {
  const a = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(toward.slice(i, i + 2), 16));
  return toHex(a.map((v, i) => v + (b[i] - v) * amount) as [number, number, number]);
}

export function extractPalette(src: string, count = 6): Promise<Swatch[]> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      try {
        const size = 96;
        const ratio = Math.min(size / image.naturalWidth, size / image.naturalHeight);
        const w = Math.max(1, Math.round(image.naturalWidth * ratio));
        const h = Math.max(1, Math.round(image.naturalHeight * ratio));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("no canvas");
        context.drawImage(image, 0, 0, w, h);
        const data = context.getImageData(0, 0, w, h).data;
        const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 200) continue;
          const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
          const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
          bucket.n++;
          bucket.r += data[i];
          bucket.g += data[i + 1];
          bucket.b += data[i + 2];
          buckets.set(key, bucket);
        }
        const total = [...buckets.values()].reduce((sum, bucket) => sum + bucket.n, 0) || 1;
        const sorted = [...buckets.values()].sort((a, b) => b.n - a.n).map((bucket) => ({ rgb: [bucket.r / bucket.n, bucket.g / bucket.n, bucket.b / bucket.n] as [number, number, number], n: bucket.n }));
        const merged: { rgb: [number, number, number]; n: number }[] = [];
        for (const item of sorted) {
          const near = merged.find((m) => distance(m.rgb, item.rgb) < 34);
          if (near) {
            const n = near.n + item.n;
            near.rgb = near.rgb.map((v, i) => (v * near.n + item.rgb[i] * item.n) / n) as [number, number, number];
            near.n = n;
          } else merged.push({ ...item });
        }
        resolve(
          merged
            .sort((a, b) => b.n - a.n)
            .slice(0, count)
            .map((item) => ({ hex: toHex(item.rgb), rgb: item.rgb.map(Math.round) as [number, number, number], share: item.n / total })),
        );
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => reject(new Error("The image could not be read"));
    image.src = src;
  });
}
