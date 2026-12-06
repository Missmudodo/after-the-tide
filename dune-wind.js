function duneWind(p, host) {
  const width = Number(host.dataset.size);
  const height = Math.round(width * 5 / 7);
  const status = host.querySelector('.art-status');
  const canvasWidth = 1120;
  const canvasHeight = 800;
  const dunes = [
    { level: 422, phase: 0.8, amplitude: 43, slope: -0.056, color: '#D8A76F' },
    { level: 541, phase: 2.2, amplitude: 65, slope: -0.09, color: '#BD844C' },
    { level: 684, phase: -0.5, amplitude: 78, slope: -0.1, color: '#9A603B' },
  ];
  const clumps = [
    { x: 86, depth: 55, radius: 62, blades: 61, scale: 0.57, dune: 1 },
    { x: 425, depth: 61, radius: 55, blades: 38, scale: 0.45, dune: 1 },
    { x: 745, depth: 43, radius: 79, blades: 90, scale: 0.65, dune: 1 },
    { x: 969, depth: 62, radius: 72, blades: 64, scale: 0.63, dune: 1 },
    { x: 195, depth: 57, radius: 110, blades: 162, scale: 1.08, dune: 2 },
    { x: 556, depth: 80, radius: 44, blades: 55, scale: 0.72, dune: 2 },
    { x: 825, depth: 111, radius: 127, blades: 192, scale: 1.13, dune: 2 },
    { x: 1081, depth: 52, radius: 61, blades: 55, scale: 0.85, dune: 2 },
  ];

  function ridge(dune, x) {
    return dune.level + dune.slope * x
      + dune.amplitude * Math.sin(x * 0.0047 + dune.phase)
      + 11 * Math.sin(x * 0.0092 - dune.phase);
  }

  function drawDune(dune, next) {
    p.noStroke();
    p.fill(dune.color);
    p.beginShape();
    for (let x = -4; x <= canvasWidth + 4; x += 4) p.vertex(x, ridge(dune, x));
    p.vertex(canvasWidth + 4, canvasHeight);
    p.vertex(-4, canvasHeight);
    p.endShape(p.CLOSE);

    p.strokeWeight(0.9);
    for (let mark = 0; mark < 530; mark++) {
      const x = p.random(-22, canvasWidth);
      const end = x + p.random(4, 36);
      const top = Math.max(ridge(dune, x), ridge(dune, end)) + 6;
      const floor = next ? Math.min(ridge(next, x), ridge(next, end)) : canvasHeight;
      if (floor - top < 12) continue;
      const y = p.random(top, floor - 6);
      p.stroke(254, 220, 159, p.random(12, 53));
      p.line(x, y, end, y - p.random(0.7, 5));
    }
  }

  function drawGrass(clump) {
    p.noFill();
    for (let blade = 0; blade < clump.blades; blade++) {
      const spread = p.random(-1, 1) * clump.radius;
      const x = clump.x + spread;
      const y = ridge(dunes[clump.dune], x) + clump.depth + p.random(-14, 14);
      if (y > canvasHeight + 14) continue;
      const length = p.random(34, 127) * clump.scale * (1 - 0.36 * Math.abs(spread / clump.radius));
      const lean = length * p.random(0.48, 1.18);
      p.strokeWeight(p.random(0.55, 1.5) * clump.scale);
      if (blade % 3 === 0) p.stroke(244, 203, 131, p.random(85, 189));
      else p.stroke(59, 58, 35, p.random(96, 191));
      p.bezier(x, y, x - length * 0.09, y - length * 0.4,
        x + lean * 0.57, y - length * 0.72, x + lean, y - length * 0.78);
    }
  }

  p.setup = () => {
    p.pixelDensity(1);
    const canvas = p.createCanvas(width, height);
    canvas.elt.setAttribute('role', 'img');
    canvas.elt.setAttribute('aria-label', '暖沙色的层叠沙丘上，深浅相间的草茎一齐向右弯曲');
    p.noLoop();
  };

  p.draw = () => {
    p.randomSeed(602);
    p.push();
    p.scale(width / canvasWidth, height / canvasHeight);
    const upperSky = p.color('#777E7D');
    const warmSky = p.color('#EED5A4');
    p.noStroke();
    for (let y = 0; y < canvasHeight; y += 2) {
      p.fill(p.lerpColor(upperSky, warmSky, Math.min(1, y / 465)));
      p.rect(0, y, canvasWidth, 2);
    }
    dunes.forEach((dune, index) => drawDune(dune, dunes[index + 1]));
    clumps.forEach(drawGrass);

    p.strokeWeight(1);
    for (let grain = 0; grain < 8600; grain++) {
      const tone = grain % 2 === 0 ? 43 : 245;
      p.stroke(tone, tone, tone, p.random(3, 18));
      p.point(p.random(canvasWidth), p.random(canvasHeight));
    }
    p.pop();
    status.hidden = true;
  };
}

for (const host of document.querySelectorAll('[data-dune-wind]')) {
  if (typeof window.p5 === 'function') {
    new window.p5(p => duneWind(p, host), host);
  } else {
    host.querySelector('.art-status').textContent = '作品载入失败。请检查网络后刷新。';
  }
}
