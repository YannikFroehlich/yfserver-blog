// Images for the post editor (/edit/), made in the browser: uploads as WebP and the link preview of a post.

const base64 = async (blob: Blob) => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
};

const encode = (canvas: HTMLCanvasElement, type: string, quality?: number) => new Promise<Blob>((done, fail) =>
  canvas.toBlob((blob) => blob?.type === type ? done(blob) : fail(new Error(`no ${type}`)), type, quality));

function newCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d')! };
}

/** Shrinks a picture to what the page shows. Drawing it anew also drops its metadata, such as the place of a photo. */
export async function toWebp(file: Blob) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / bitmap.width, 3000 / bitmap.height);
  const { canvas, ctx } = newCanvas(Math.max(1, Math.round(bitmap.width * scale)), Math.max(1, Math.round(bitmap.height * scale)));
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await encode(canvas, 'image/webp', 0.85);
  return { data: await base64(blob), url: URL.createObjectURL(blob) };
}

/** Link preview of a post (1200x630 PNG). Same picture as render_post() in scripts/og-image.py: change both together. */
export async function previewImage(title: string) {
  const W = 1200, H = 630, apps = ['#c2a276', '#3b82f6', '#ff916b', '#14b8a6'];
  const { canvas, ctx } = newCanvas(W, H);
  const font = (size: number, weight: number) => `${weight} ${size}px Geist`;
  const logo = new Image(176, 176);
  logo.src = '/yfserver/logo.svg';
  await Promise.all([logo.decode(), ...[500, 600].map((w) => document.fonts.load(font(84, w)))]);

  ctx.fillStyle = '#0a0a0b';
  ctx.fillRect(0, 0, W, H);
  const M = 330; // room around the picture, otherwise the blur fades out at its edges
  const glow = newCanvas(W + 2 * M, H + 2 * M);
  apps.forEach((color, i) => {
    glow.ctx.fillStyle = color;
    glow.ctx.beginPath();
    glow.ctx.ellipse(M + 180 + i * 280, M - 70, 260, 250, 0, 0, 7);
    glow.ctx.fill();
  });
  ctx.filter = 'blur(110px)';
  ctx.globalAlpha = 1 / 3;
  ctx.drawImage(glow.canvas, -M, -M);
  ctx.filter = 'none';
  ctx.globalAlpha = 1;

  // y is the top of the line, or its middle
  const text = (s: string, x: number, y: number, size: number, weight: number, color: string, middle = false) => {
    ctx.font = font(size, weight);
    ctx.fillStyle = color;
    const m = ctx.measureText(s);
    ctx.fillText(s, x, middle ? y + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 : y + m.fontBoundingBoxAscent);
    return m.width;
  };
  ctx.drawImage(logo, 80, 66, 44, 44);
  ctx.strokeStyle = 'rgba(255, 255, 255, .13)';
  ctx.beginPath();
  ctx.roundRect(80.5, 66.5, 43, 43, 10);
  ctx.stroke();
  const name = text('yfserver', 138, 88, 34, 600, '#ededeb', true);
  text('.', 138 + name, 88, 34, 600, '#55554f', true);
  apps.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(W - 80 - (apps.length - 1 - i) * 30, 550, 8, 0, 7);
    ctx.fill();
  });

  let lines: string[] = [], size = 0;
  for (size of [84, 74, 64, 56]) {
    ctx.font = font(size, 500);
    lines = [''];
    for (const word of title.split(/\s+/)) {
      const test = `${lines.at(-1)} ${word}`.trim();
      if (!lines.at(-1) || ctx.measureText(test).width <= W - 160) lines[lines.length - 1] = test;
      else lines.push(word);
    }
    if (lines.length <= 3) break;
  }
  const height = Math.round(size * 1.12), top = 330 - Math.floor(lines.length * height / 2);
  text('Blog', 80, top - 56, 28, 500, '#55554f');
  lines.forEach((l, i) => text(l, 76, top + i * height, size, 500, '#ededeb'));
  text('Yannik Fröhlich · yfserver.de', 80, 530, 28, 500, '#8b8b87');
  return base64(await encode(canvas, 'image/png'));
}
