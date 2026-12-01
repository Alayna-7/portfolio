const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

const LEAF_COUNT = 28;
const DOT_COUNT = 45;
const LEAF_COLORS = ["#f4585f", "#ff6f69", "#e24a55", "#f98b8b", "#d9434f"];
const DOT_COLORS = ["#ffffff", "#ffffff", "#fbe3cf", "#f5d6b8", "#cfd0d8"];

let W, H;
function resize() {
  const dpr = window.devicePixelRatio || 1;
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

// Drawing a leaf shape
const rand = (a, b) => a + Math.random() * (b - a);

const leafPath = new Path2D();
(function buildLeaf() {
  const pts = [];
  const spikes = 5;
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (Math.PI * i) / spikes - Math.PI / 2;
    const r = i % 2 === 0 ? 1 : 0.42;
    pts.push([Math.cos(angle) * r, Math.sin(angle) * r]);
  }
  leafPath.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) leafPath.lineTo(pts[i][0], pts[i][1]);
  leafPath.closePath();
  leafPath.moveTo(0, 0.4);
  leafPath.lineTo(0, 1.25);
})();

function makeLeaf(initial) {
  return {
    x: rand(-50, W + 50),
    y: initial ? rand(-H, H) : rand(-80, -20),
    size: rand(7, 15),
    color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
    fall: rand(0.3, 0.9),
    wind: rand(-0.6, -0.15),
    swayAmp: rand(0.4, 1.4),
    swaySpeed: rand(0.01, 0.03),
    phase: rand(0, Math.PI * 2),
    rot: rand(0, Math.PI * 2),
    rotSpeed: rand(-0.025, 0.025),
    flip: rand(0, Math.PI * 2),
    flipSpeed: rand(0.02, 0.05)
  };
}

// Drawing a dot shape

function makeDot(initial) {
  const life = rand(300, 700);
  return {
    x: rand(0, W),
    y: initial ? rand(0, H) : H + rand(0, 40),
    r: rand(1.5, 4.5),
    color: DOT_COLORS[Math.floor(Math.random() * DOT_COLORS.length)],
    rise: rand(0.25, 0.8),
    wobble: rand(0.2, 0.6),
    phase: rand(0, Math.PI * 2),
    age: initial ? rand(0, life) : 0,
    life: life
  };
}

// Initialize leaves and dots
const leaves = Array.from({ length: LEAF_COUNT }, () => makeLeaf(true));
const dots = Array.from({ length: DOT_COUNT }, () => makeDot(true));

function update() {
  for (let i = 0; i < leaves.length; i++) {
    const l = leaves[i];
    l.phase += l.swaySpeed;
    l.x += l.wind + Math.sin(l.phase) * l.swayAmp;
    l.y += l.fall;
    l.rot += l.rotSpeed;
    l.flip += l.flipSpeed;
    if (l.y > H + 40 || l.x < -80 || l.x > W + 80) leaves[i] = makeLeaf(false);
  }

  for (let i = 0; i < dots.length; i++) {
    const d = dots[i];
    d.age++;
    d.phase += 0.02;
    d.y -= d.rise;
    d.x += Math.sin(d.phase) * d.wobble;
    if (d.age > d.life || d.y < -10) dots[i] = makeDot(false);
  }
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  for (const d of dots) {
    const t = d.age / d.life;
    const alpha = Math.min(t * 6, 1) * (1 - t);
    ctx.globalAlpha = Math.max(alpha, 0) * 0.9;
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  for (const l of leaves) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.scale(l.size, l.size * Math.max(Math.abs(Math.cos(l.flip)), 0.25));
    ctx.fillStyle = l.color;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 0.08;
    ctx.fill(leafPath);
    ctx.stroke(leafPath);
    ctx.restore();
  }
}

// Animation loop

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

if (reduceMotion) {
  draw();
} else {
  loop();
}

// Switching tabs

const tabs = document.querySelectorAll(".tab");
const sections = document.querySelectorAll(".main section");
const layout = document.querySelector(".contentLayout");

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    // reset everything
    tabs.forEach(t => t.classList.remove("active"));
    sections.forEach(s => {
      s.classList.remove("active");
      s.classList.add("hidden");
    });

    // show the clicked tab's section
    tab.classList.add("active");
    const target = document.getElementById(tab.dataset.target);
    target.classList.remove("hidden");
    target.classList.add("active");

    // side boxes only appear on the About tab
    layout.classList.toggle("full", tab.dataset.target !== "aboutMyself");
  });
});

// Collapsible buttons

document.querySelectorAll(".collapsible").forEach(btn => {
  btn.addEventListener("click", () => {
    btn.classList.toggle("active");
    btn.nextElementSibling.classList.toggle("open");
  });
});