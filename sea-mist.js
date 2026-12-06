function seaMist(p, host) {
  const width = Number(host.dataset.size);
  const height = Math.round(width * 5 / 7);
  const status = host.querySelector('.art-status');
  const ridges = [
    { center: 895, base: 435, reach: 420, lift: 62, roughness: 12, color: '#ADB9BC', phase: 9 },
    { center: 205, base: 490, reach: 380, lift: 87, roughness: 23, color: '#879DA5', phase: 19 },
    { center: 935, base: 557, reach: 335, lift: 116, roughness: 31, color: '#627F8B', phase: 36 },
    { center: 156, base: 650, reach: 350, lift: 130, roughness: 40, color: '#405C6D', phase: 52 },
    { center: 120, base: 818, reach: 415, lift: 166, roughness: 53, color: '#253B4D', phase: 75 },
  ];

  function ridgeHeight(x, ridge) {
    const offset = (x - ridge.center) / ridge.reach;
    const headland = Math.max(0, 1 - offset * offset);
    const outline = Math.pow(headland, 1.8);
    const texture = p.noise(x * 0.011, ridge.phase) - 0.5;
    return ridge.base - (ridge.lift + texture * ridge.roughness) * outline;
  }

  function showRidge(ridge) {
    p.noStroke();
    p.fill(ridge.color);
    p.beginShape();
    for (let x = 0; x <= 1120; x += 4) p.vertex(x, ridgeHeight(x, ridge));
    p.vertex(1120, 800);
    p.vertex(0, 800);
    p.endShape(p.CLOSE);
  }

  p.setup = () => {
    p.pixelDensity(1);
    const canvas = p.createCanvas(width, height);
    canvas.elt.setAttribute('role', 'img');
    canvas.elt.setAttribute('aria-label', '浅灰海雾里，五层蓝灰色岬角从远到近逐渐清晰');
    p.noLoop();
  };

  p.draw = () => {
    p.randomSeed(911);
    p.noiseSeed(911);
    p.push();
    p.scale(width / 1120, height / 800);
    const zenith = p.color('#9FADB8');
    const horizon = p.color('#D9DBD4');
    const lowWater = p.color('#7A929B');
    const waterline = 391;
    p.noStroke();

    for (let y = 0; y < 800; y += 2) {
      const color = y < waterline
        ? p.lerpColor(zenith, horizon, y / waterline)
        : p.lerpColor(horizon, lowWater, (y - waterline) / (800 - waterline));
      p.fill(color);
      p.rect(0, y, 1120, 2);
    }

    ridges.forEach((ridge, index) => {
      showRidge(ridge);
      const next = ridges[index + 1];
      if (!next) return;
      p.strokeWeight(0.8);
      for (let ripple = 0; ripple < 122; ripple++) {
        const x = p.random(10, 1100);
        const length = p.random(3, 38);
        const from = Math.max(ridgeHeight(x, ridge), ridgeHeight(x + length, ridge)) + 5;
        const to = Math.min(ridgeHeight(x, next), ridgeHeight(x + length, next)) - 3;
        if (to <= from) continue;
        const y = p.random(from, to);
        p.stroke(228, 231, 218, p.random(15, 61));
        p.line(x, y, x + length, y);
      }
    });

    p.strokeWeight(1);
    for (let grain = 0; grain < 8900; grain++) {
      const tone = grain % 2 === 0 ? 33 : 238;
      p.stroke(tone, tone, tone, p.random(3, 20));
      p.point(p.random(1120), p.random(800));
    }
    p.pop();
    status.hidden = true;
  };
}

for (const host of document.querySelectorAll('[data-sea-mist]')) {
  if (typeof window.p5 === 'function') {
    new window.p5(p => seaMist(p, host), host);
  } else {
    host.querySelector('.art-status').textContent = '作品载入失败。请检查网络后刷新。';
  }
}
