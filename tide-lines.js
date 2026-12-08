function tideLines(p, host) {
  const sceneWidth = 1120;
  const sceneHeight = 800;
  const width = Number(host.dataset.size);
  const height = Math.round(width * sceneHeight / sceneWidth);
  const status = host.querySelector('.art-status');
  const radius = 190;
  const segments = [];
  let grain;
  let canvas;
  let pointer;
  let animationFrame = null;

  function prepareLines() {
    const sea = p.color('#507975');
    const sand = p.color('#F1CC91');
    const mid = p.color('#A9BD9C');

    for (let row = -18; row < 131; row++) {
      const shore = row * 7.4;
      const weight = p.random(0.55, 1.9);
      let segment = null;

      for (let x = -24; x <= 1144; x += 4) {
        const swell = p.noise(x * 0.0025, row * 0.022);
        const distanceToBasin = (x - 410) / 315;
        const basin = Math.exp(-(distanceToBasin ** 2));
        const y = shore + x * 0.19 - 172 * basin + (swell - 0.5) * 113;
        const edge = p.noise(18 + x * 0.012, row * 0.19);

        if (edge < 0.27) {
          segment = null;
          continue;
        }

        if (!segment) {
          const warm = p.constrain((row - 16) / 113 + (swell - 0.5) * 0.42, 0, 1);
          const ink = warm < 0.52 ? p.lerpColor(sea, mid, warm / 0.52) : p.lerpColor(mid, sand, (warm - 0.52) / 0.48);
          ink.setAlpha(p.random(68, 214));
          const path = new Path2D();
          path.moveTo(x, y);
          segment = { path, ink: ink.toString(), weight, firstX: x, minY: y, maxY: y, heights: [] };
          segments.push(segment);
        } else {
          segment.path.lineTo(x, y);
        }

        segment.heights.push(y);
        segment.minY = Math.min(segment.minY, y);
        segment.maxY = Math.max(segment.maxY, y);
      }
    }
  }

  function prepareGrain() {
    grain = p.createGraphics(width, height);
    grain.pixelDensity(1);
    grain.scale(width / sceneWidth);
    grain.strokeWeight(1);
    for (let dot = 0; dot < 9500; dot++) {
      const x = p.random(sceneWidth);
      const y = p.random(sceneHeight);
      grain.stroke(226, 213, 171, p.random(4, 24));
      grain.point(x, y);
    }
  }

  function moveWave(event) {
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.max(bounds.width / width, bounds.height / height);
    if (!scale) return;
    // The full-screen artwork uses centered object-fit: cover.
    const x = (event.clientX - bounds.left - (bounds.width - width * scale) / 2) / scale;
    const y = (event.clientY - bounds.top - (bounds.height - height * scale) / 2) / scale;
    pointer = { x: x * sceneWidth / width, y: y * sceneWidth / width, lastMove: performance.now() };
    if (animationFrame === null) animationFrame = window.requestAnimationFrame(animateWave);
  }

  function animateWave() {
    animationFrame = null;
    p.redraw();
    if (pointer) animationFrame = window.requestAnimationFrame(animateWave);
  }

  function drawWaveSegment(context, segment, time, intensity) {
    const lastX = segment.firstX + (segment.heights.length - 1) * 4;
    if (intensity === 0 || lastX < pointer.x - radius || segment.firstX > pointer.x + radius
      || segment.maxY < pointer.y - radius || segment.minY > pointer.y + radius) {
      context.stroke(segment.path);
      return;
    }

    context.beginPath();
    segment.heights.forEach((y, index) => {
      const x = segment.firstX + index * 4;
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const squaredDistance = dx * dx + dy * dy;
      let offset = 0;
      if (squaredDistance < radius * radius) {
        const distance = Math.sqrt(squaredDistance);
        const falloff = 0.5 + 0.5 * Math.cos(Math.PI * distance / radius);
        offset = Math.sin(distance * 0.06 - time * 0.012) * 28 * intensity * falloff;
      }
      if (index === 0) context.moveTo(x, y + offset);
      else context.lineTo(x, y + offset);
    });
    context.stroke();
  }

  p.setup = () => {
    p.pixelDensity(1);
    canvas = p.createCanvas(width, height).elt;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', '青灰与沙金色的弧线在深青色背景上层层铺开');
    p.noLoop();
    p.randomSeed(104);
    p.noiseSeed(104);
    prepareLines();
    prepareGrain();

    if (host.classList.contains('stage')) {
      host.addEventListener('mouseenter', moveWave);
      host.addEventListener('mousemove', moveWave);
      host.addEventListener('mouseleave', () => {
        if (pointer) pointer.lastMove = Math.min(pointer.lastMove, performance.now() - 120);
      });
    }
  };

  p.draw = () => {
    const time = performance.now();
    const intensity = pointer ? Math.max(0, 1 - Math.max(0, time - pointer.lastMove - 120) / 700) ** 2 : 0;
    p.background('#172723');
    p.push();
    p.scale(width / sceneWidth);
    const context = p.drawingContext;
    context.lineCap = 'round';
    for (const segment of segments) {
      context.strokeStyle = segment.ink;
      context.lineWidth = segment.weight;
      drawWaveSegment(context, segment, time, intensity);
    }
    p.pop();
    p.image(grain, 0, 0);
    status.hidden = true;
    if (intensity === 0) pointer = null;
  };
}

for (const host of document.querySelectorAll('[data-tide-lines]')) {
  if (typeof window.p5 === 'function') {
    new window.p5(p => tideLines(p, host), host);
  } else {
    host.querySelector('.art-status').textContent = '作品载入失败。请检查网络后刷新。';
  }
}
