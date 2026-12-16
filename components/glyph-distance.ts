// Pack signed distance in logical pixels into G/B; retain R as glyph coverage.
export function encodeGlyphDistance(pixels: Uint8ClampedArray, width: number, height: number, pixelRatio: number) {
  const distance = new Float32Array(width * height).fill(1e6);
  const inside = (index: number) => pixels[index * 4] >= 128;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const filled = inside(i);
      if ((x > 0 && inside(i - 1) !== filled)
        || (x + 1 < width && inside(i + 1) !== filled)
        || (y > 0 && inside(i - width) !== filled)
        || (y + 1 < height && inside(i + width) !== filled)) distance[i] = 0;
    }
  }
  // Separable squared Euclidean transform avoids faceted chamfer normals.
  const length = Math.max(width, height);
  const source = new Float64Array(length);
  const result = new Float64Array(length);
  const sites = new Int32Array(length);
  const boundaries = new Float64Array(length + 1);
  const transform = (count: number) => {
    let k = 0;
    sites[0] = 0;
    boundaries[0] = -Infinity;
    boundaries[1] = Infinity;
    for (let q = 1; q < count; q++) {
      let crossing;
      do {
        const v = sites[k];
        crossing = ((source[q] + q * q) - (source[v] + v * v)) / (2 * (q - v));
        if (crossing > boundaries[k]) break;
        k--;
      } while (k >= 0);
      k++;
      sites[k] = q;
      boundaries[k] = crossing;
      boundaries[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < count; q++) {
      while (boundaries[k + 1] < q) k++;
      result[q] = (q - sites[k]) ** 2 + source[sites[k]];
    }
  };
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) source[y] = distance[y * width + x];
    transform(height);
    for (let y = 0; y < height; y++) distance[y * width + x] = result[y];
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) source[x] = distance[y * width + x];
    transform(width);
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      distance[i] = Math.sqrt(result[x]) + 0.5;
      const signed = Math.min(distance[i] / pixelRatio, 127) * (inside(i) ? -1 : 1);
      const packed = Math.round((signed + 128) * 256);
      pixels[i * 4 + 1] = packed >> 8;
      pixels[i * 4 + 2] = packed & 255;
    }
  }
}

// A zoomed portal needs subpixel coverage even between the original contour samples.
// Three box passes approximate a Gaussian. The zero crossing stays sharp in the shader.
export function smoothPortalDistance(pixels: Uint8ClampedArray, width: number, height: number) {
  const field = new Float32Array(width * height);
  const buffer = new Float32Array(field.length);
  for (let i = 0; i < field.length; i++) field[i] = .5 - pixels[i * 4] / 255;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 2; i < field.length - 2; i++) {
      buffer[i] = (field[i-2] + field[i-1] + field[i] + field[i+1] + field[i+2]) / 5;
    }
    for (let i = 2 * width; i < field.length - 2 * width; i++) {
      field[i] = (buffer[i-2*width] + buffer[i-width] + buffer[i] + buffer[i+width] + buffer[i+2*width]) / 5;
    }
  }
  // The centre weight of three five-tap passes is 19/125. Recover pixel units
  // near the edge and keep the original distances deeper inside the bevel.
  for (let i = 0; i < field.length; i++) {
    const k = i * 4 + 1;
    const d = pixels[k] + pixels[k+1] / 256 - 128;
    const weight = Math.max(0, Math.min(1, (5 - Math.abs(d)) / 3));
    const packed = Math.round((128 + d + (field[i] * 125 / 19 - d) * weight) * 256);
    pixels[k] = packed >> 8;
    pixels[k+1] = packed & 255;
  }
}
