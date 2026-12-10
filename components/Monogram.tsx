"use client";
import { useWedding } from "./WeddingProvider";

// Renders /public/monogram/monogram-web.png as a CSS mask so it takes the surrounding text color.
// `full`: the monogram as drawn (burgundy F, moss-green P and the pink blossom sprig) instead of one colour.
export default function Monogram({ className = "", full = false }: { className?: string; full?: boolean }) {
  const wedding = useWedding();
  const [a, b] = wedding.monogram;
  if (full) return <img className={`monogram monogram-full ${className}`} src={wedding.monogramImage} alt={`${a}${b} monogram`} />;
  const mask = `url("${wedding.monogramImage}")`;
  return <span className={`monogram ${className}`} role="img" aria-label={`${a}${b} monogram`} style={{ WebkitMaskImage: mask, maskImage: mask }} />;
}
