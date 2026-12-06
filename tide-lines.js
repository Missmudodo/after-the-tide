function tideLines(p, host) {
  const width = Number(host.dataset.size);
  const height = Math.round(width * 5 / 7);
  const status = host.querySelector('.art-status');

  p.setup = () => {
    p.pixelDensity(1);
    const canvas = p.createCanvas(width, height);
    canvas.elt.setAttribute('role', 'img');
    canvas.elt.setAttribute('aria-label', '青灰与沙金色的弧线在深青色背景上层层铺开');
    p.noLoop();
  };

  p.draw = () => {
    p.randomSeed(104);
    p.noiseSeed(104);
    p.background('#172723');
    p.push();
    p.scale(width / 1120);

    const sea = p.color('#507975');
    const sand = p.color('#F1CC91');
    const mid = p.color('#A9BD9C');

    for (let row = -18; row < 131; row++) {
      const shore = row * 7.4;
      let drawing = false;
      p.noFill();
      p.strokeWeight(p.random(0.55, 1.9));

      for (let x = -24; x <= 1144; x += 4) {
        const swell = p.noise(x * 0.0025, row * 0.022);
        const distanceToBasin = (x - 410) / 315;
        const basin = Math.exp(-(distanceToBasin ** 2));
        const y = shore + x * 0.19 - 172 * basin + (swell - 0.5) * 113;
        const edge = p.noise(18 + x * 0.012, row * 0.19);

        if (edge < 0.27) {
          if (drawing) p.endShape();
          drawing = false;
          continue;
        }

        if (!drawing) {
          const warm = p.constrain((row - 16) / 113 + (swell - 0.5) * 0.42, 0, 1);
          const ink = warm < 0.52 ? p.lerpColor(sea, mid, warm / 0.52) : p.lerpColor(mid, sand, (warm - 0.52) / 0.48);
          ink.setAlpha(p.random(68, 214));
          p.stroke(ink);
          p.beginShape();
          drawing = true;
        }
        p.vertex(x, y);
      }

      if (drawing) p.endShape();
    }

    p.strokeWeight(1);
    for (let grain = 0; grain < 9500; grain++) {
      const x = p.random(1120);
      const y = p.random(800);
      p.stroke(226, 213, 171, p.random(4, 24));
      p.point(x, y);
    }

    p.pop();
    status.hidden = true;
  };
}

for (const host of document.querySelectorAll('[data-tide-lines]')) {
  if (typeof window.p5 === 'function') {
    new window.p5(p => tideLines(p, host), host);
  } else {
    host.querySelector('.art-status').textContent = '作品载入失败。请检查网络后刷新。';
  }
}
