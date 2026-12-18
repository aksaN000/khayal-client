const MEDIA = "aksan000.github.io/khayal-media/art/";

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (src.includes(MEDIA)) {
    const small = width <= 720;
    const isSmall = src.includes("/art/sm/");
    const url = small && !isSmall ? src.replace("/art/", "/art/sm/") : !small && isSmall ? src.replace("/art/sm/", "/art/") : src;
    return `${url}?w=${width}`;
  }
  const joiner = src.includes("?") ? "&" : "?";
  return `${src}${joiner}w=${width}`;
}
