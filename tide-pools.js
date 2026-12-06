function tidePools(p, host) {
  const width = Number(host.dataset.size);
  const height = Math.round(width * 5 / 7);
  const status = host.querySelector('.art-status');
  const pools = [
    { x: 417, y: 400, rx: 320, ry: 157, rotation: -0.38, phase: 0.7 },
    { x: 819, y: 197, rx: 170, ry: 76, rotation: -0.33, phase: 2.9 },
    { x: 855, y: 578, rx: 178, ry: 100, rotation: -0.28, phase: 4.2 },
  ];

  function contour(pool, scale, start = 0, end = p.TWO_PI) {
    const steps = Math.ceil(146 * (end - start) / p.TWO_PI);
    const rotationCos = Math.cos(pool.rotation);
    const rotationSin = Math.sin(pool.rotation);
    p.beginShape();
    for (let step = 0; step <= steps; step++) {
      const angle = start + (end - start) * step / steps;
      const wobble = 1 + 0.13 * Math.sin(angle * 3 + pool.phase)
        + 0.075 * Math.sin(angle * 5 - pool.phase) + 0.04 * Math.cos(angle * 8 + pool.phase);
      const x = Math.cos(angle) * pool.rx * wobble * scale;
      const y = Math.sin(angle) * pool.ry * wobble * scale;
      p.vertex(
        pool.x + x * rotationCos - y * rotationSin - 26 * (1 - scale),
        pool.y + x * rotationSin + y * rotationCos + 14 * (1 - scale),
      );
    }
    if (end - start === p.TWO_PI) p.endShape(p.CLOSE);
    else p.endShape();
  }

  p.setup = () => {
    p.pixelDensity(1);
    const canvas = p.createCanvas(width, height);
    canvas.elt.setAttribute('role', 'img');
    canvas.elt.setAttribute('aria-label', '带有青绿色层叠轮廓的三处潮池，散落在深色的岩面上');
    p.noLoop();
  };

  p.draw = () => {
    p.randomSeed(246);
    p.noiseSeed(246);
    p.background('#2C3027');
    p.push();
    p.scale(width / 1120, height / 800);
    p.noFill();

    for (let row = -10; row < 86; row++) {
      p.stroke(186, 163, 118, p.random(12, 45));
      p.strokeWeight(p.random(0.6, 1.4));
      p.beginShape();
      for (let x = -20; x <= 1140; x += 8) {
        const relief = (p.noise(x * 0.004, row * 0.043 + 4) - 0.5) * 108;
        p.vertex(x, row * 12 + x * 0.11 + relief);
      }
      p.endShape();
    }

    const rim = p.color('#A9B48D');
    const shallows = p.color('#517E70');
    const deep = p.color('#163C3D');
    const shallowBand = 0.42;
    for (const pool of pools) {
      p.fill('#151F1C');
      p.stroke('#151F1C');
      p.strokeWeight(12);
      contour(pool, 1.047);

      p.strokeWeight(1.05);
      for (let band = 0; band < 29; band++) {
        const fraction = band / 28;
        const color = fraction < shallowBand
          ? p.lerpColor(rim, shallows, fraction / shallowBand)
          : p.lerpColor(shallows, deep, (fraction - shallowBand) / (1 - shallowBand));
        p.fill(color);
        p.stroke(207, 219, 178, band % 4 === 0 ? 86 : 24);
        contour(pool, 1 - fraction * 0.96);
      }

      p.noFill();
      for (let reflection = 0; reflection < 15; reflection++) {
        const angle = p.random(p.TWO_PI);
        p.stroke(217, 234, 203, p.random(32, 129));
        p.strokeWeight(p.random(0.7, 1.8));
        contour(pool, p.random(0.58, 0.98), angle, angle + p.random(0.14, 0.61));
      }
    }

    p.strokeWeight(1);
    for (let grain = 0; grain < 7800; grain++) {
      p.stroke(240, 222, 177, p.random(4, 23));
      p.point(p.random(1120), p.random(800));
    }
    p.pop();
    status.hidden = true;
  };
}

for (const host of document.querySelectorAll('[data-tide-pools]')) {
  if (typeof window.p5 === 'function') {
    new window.p5(p => tidePools(p, host), host);
  } else {
    host.querySelector('.art-status').textContent = '作品载入失败。请检查网络后刷新。';
  }
}
