export const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

export const checkCollision = (rect1: { x: number, y: number, width: number, height: number }, 
                              rect2: { x: number, y: number, width: number, height: number }) => {
  return rect1.x < rect2.x + rect2.width &&
         rect1.x + rect1.width > rect2.x &&
         rect1.y < rect2.y + rect2.height &&
         rect1.y + rect1.height > rect2.y;
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const drawGlowRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, blur = 10) => {
  ctx.save();
  ctx.shadowBlur = blur;
  ctx.shadowColor = color;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
};

export const drawNeonLine = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, width = 2) => {
  ctx.save();
  ctx.shadowBlur = 10;
  ctx.shadowColor = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
};
