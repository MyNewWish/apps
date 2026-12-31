function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const part = parseInt(color.slice(start, start + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** White if it can be read on this color (contrast of 4.5 or more), otherwise black, which then always can. */
export const wordsOn = (color: string) => (1.05 / (luminance(color) + 0.05) >= 4.5 ? '#ffffff' : '#000000');
