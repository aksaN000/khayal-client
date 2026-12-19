// The media library keeps a 640px copy of every image in an sm folder beside the 1600px one,
// so small screens and thumbnails get the light file.
const MEDIA = /^(https:\/\/aksan000\.github\.io\/khayal-media\/art\/(?:community\/)?)([^/?]+\.webp)$/;

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const match = width <= 640 ? src.match(MEDIA) : null;
  const url = match ? `${match[1]}sm/${match[2]}` : src;
  return `${url}${url.includes("?") ? "&" : "?"}w=${width}`;
}
