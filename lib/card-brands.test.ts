import { describe, expect, it } from "vitest";
import { allBrands, localBrand, patterns } from "./card-brands";

type Rgb = [number, number, number];

const rgb = (hex: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const lighten = (color: Rgb, alpha: number): Rgb =>
  color.map((c) => c + (255 - c) * alpha) as Rgb;
const luminance = (color: Rgb) => {
  const [r, g, b] = color.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe("card looks", () => {
  it.each(Object.entries(allBrands))("%s has readable text everywhere on the card", (_, brand) => {
    for (const stop of [brand.from, brand.to]) {
      for (const alpha of [0, patterns[brand.pattern].alpha]) {
        const ratio = contrast(rgb(brand.text), lighten(rgb(stop), alpha));
        expect(ratio, `${brand.text} on ${stop}, ${alpha} white`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("gives a local method the same look every time", () => {
    expect(localBrand("PIX")).toBe(localBrand("PIX"));
  });
});
