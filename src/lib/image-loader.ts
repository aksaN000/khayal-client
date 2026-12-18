export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
