let paperLayer;
let inkStains = [];
let isDrawing = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  background(241, 232, 214);
  paperLayer = createGraphics(width, height);
  buildPaperTexture();
}

function draw() {
  image(paperLayer, 0, 0);

  // 更新并绘制“水分扩散”的墨滴
  for (let i = inkStains.length - 1; i >= 0; i--) {
    const stain = inkStains[i];
    stain.update();
    stain.show();
    if (stain.dead) {
      inkStains.splice(i, 1);
    }
  }
}

function mousePressed() {
  if (mouseButton !== LEFT) return;
  isDrawing = true;
  spawnStroke(mouseX, mouseY, 1.1);
}

function mouseReleased() {
  if (mouseButton !== LEFT) return;
  isDrawing = false;
}

function mouseDragged() {
  if (!isDrawing || mouseButton !== LEFT) return;
  const speed = dist(mouseX, mouseY, pmouseX, pmouseY);
  const pressure = map(speed, 0, 35, 1.7, 0.65, true);
  spawnStroke(mouseX, mouseY, pressure);
}

function spawnStroke(x, y, pressure) {
  const baseSize = random(6, 20) * pressure;
  const alpha = random(22, 45);
  const count = floor(random(2, 5));

  for (let i = 0; i < count; i++) {
    const angle = random(TWO_PI);
    const r = random(baseSize * 0.1, baseSize * 0.6);
    const px = x + cos(angle) * r;
    const py = y + sin(angle) * r;
    inkStains.push(
      new InkStain(
        px,
        py,
        baseSize * random(0.65, 1.35),
        alpha * random(0.8, 1.2)
      )
    );
  }

  // 主笔触，边缘轻微抖动，形成毛笔接触纸面感
  noStroke();
  fill(16, 16, 18, alpha + 28);
  drawInkBlob(x, y, baseSize * 0.85, 0.26, random(1000));
}

function drawInkBlob(x, y, radius, wobbleAmount, seed) {
  beginShape();
  const steps = 18;
  for (let i = 0; i < steps; i++) {
    const a = map(i, 0, steps, 0, TWO_PI);
    const n = noise(seed + cos(a) * 0.8, seed + sin(a) * 0.8);
    const rr = radius * (1 + (n - 0.5) * wobbleAmount * 2);
    vertex(x + cos(a) * rr, y + sin(a) * rr);
  }
  endShape(CLOSE);
}

function buildPaperTexture() {
  paperLayer.clear();
  paperLayer.background(241, 232, 214);

  // 大面积纤维噪声
  paperLayer.noStroke();
  for (let i = 0; i < width * height * 0.0012; i++) {
    const x = random(width);
    const y = random(height);
    const b = random(225, 250);
    const a = random(16, 32);
    paperLayer.fill(b, b - 5, b - 12, a);
    paperLayer.ellipse(x, y, random(1, 2.7), random(1, 2.2));
  }

  // 轻微竖向纹理
  paperLayer.strokeWeight(1);
  for (let x = 0; x < width; x += 2) {
    const tint = random(228, 246);
    paperLayer.stroke(tint, tint - 6, tint - 10, random(6, 16));
    paperLayer.line(x, 0, x + random(-2, 2), height);
  }
}

function keyPressed() {
  if (key === "c" || key === "C") {
    clearCanvas();
  } else if (key === "s" || key === "S") {
    saveCanvas("ink-artwork", "png");
  }
}

function clearCanvas() {
  inkStains = [];
  background(241, 232, 214);
  buildPaperTexture();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  paperLayer = createGraphics(width, height);
  clearCanvas();
}

class InkStain {
  constructor(x, y, size, alpha) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.alpha = alpha;
    this.life = random(25, 70);
    this.grow = random(0.15, 0.55);
    this.dead = false;
    this.seed = random(9999);
  }

  update() {
    this.size += this.grow;
    this.alpha *= 0.972;
    this.life -= 1;

    if (this.life < 0 || this.alpha < 1.5) {
      this.dead = true;
    }
  }

  show() {
    noStroke();
    fill(20, 20, 22, this.alpha);
    drawInkBlob(this.x, this.y, this.size, 0.35, this.seed);
  }
}
