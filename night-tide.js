function nightTide(p, host) {
  const width = Number(host.dataset.size);
  const height = Math.round(width * 5 / 7);
  const status = host.querySelector('.art-status');
  const canvasWidth = 1120;
  const canvasHeight = 800;

  function waterline(x) {
    return 185 + x * 0.39 + 43 * Math.sin(x * 0.006 - 0.7)
      + 21 * Math.sin(x * 0.011) + (p.noise(x * 0.012, 17) - 0.5) * 24;
  }

  function drawWater() {
    const deep = p.color('#101A2E');
    const shallows = p.color('#213F53');
    p.noStroke();
    for (let y = 0; y < canvasHeight; y += 2) {
      p.fill(p.lerpColor(deep, shallows, y / canvasHeight));
      p.rect(0, y, canvasWidth, 2);
    }

    p.strokeWeight(0.8);
    for (let ripple = 0; ripple < 2300; ripple++) {
      const x = p.random(-25, canvasWidth);
      const end = x + p.random(2, 31);
      const edge = Math.min(waterline(x), waterline(end));
      const distance = p.random(0, edge);
      const y = edge - distance;
      const glow = Math.exp(-(((x - 719) / 270) ** 2));
      p.stroke(142, 185, 193, p.random(4, 17) + glow * (1 - distance / edge) * 37);
      p.line(x, y, end, y + 0.1 * (end - x));
    }
  }

  function drawShore() {
    p.noStroke();
    p.fill('#211F27');
    p.beginShape();
    for (let x = 0; x <= canvasWidth; x += 4) p.vertex(x, waterline(x));
    p.vertex(canvasWidth, canvasHeight);
    p.vertex(0, canvasHeight);
    p.endShape(p.CLOSE);

    p.strokeWeight(1);
    for (let grain = 0; grain < 9200; grain++) {
      const x = p.random(canvasWidth);
      const y = p.random(canvasHeight);
      if (y < waterline(x)) continue;
      p.stroke(171, 144, 139, p.random(5, 23));
      p.point(x, y);
    }
  }

  function drawFoam() {
    for (let trace = 0; trace < 15; trace++) {
      const offset = trace * 3.7 - 19;
      const strength = Math.exp(-Math.abs(offset) / 14);
      p.strokeWeight(p.random(0.6, 1.5));
      for (let x = 0; x < canvasWidth; x += 4) {
        const end = x + 4;
        const density = p.noise(x * 0.016, trace * 0.22 + 23);
        if (density < 0.27) continue;
        const drift = 8 * Math.sin(x * 0.023 + trace * 0.42);
        p.stroke(207, 229, 221, strength * p.random(35, 169) * density);
        p.line(x, waterline(x) + offset + drift, end, waterline(end) + offset + drift);
      }
    }

    for (let fleck = 0; fleck < 3400; fleck++) {
      const x = p.random(canvasWidth);
      const distance = p.random(-1, 1) ** 3 * 42;
      p.strokeWeight(p.random(0.6, 2.3));
      p.stroke(229, 237, 214, p.random(15, 143) * (1 - Math.abs(distance) / 48));
      p.point(x, waterline(x) + distance);
    }
  }

  p.setup = () => {
    p.pixelDensity(1);
    const canvas = p.createCanvas(width, height);
    canvas.elt.setAttribute('role', 'img');
    canvas.elt.setAttribute('aria-label', '深蓝色海水与灰黑沙滩之间有一道斜向的银白色潮线');
    p.noLoop();
  };

  p.draw = () => {
    p.randomSeed(1801);
    p.noiseSeed(1801);
    p.push();
    p.scale(width / canvasWidth, height / canvasHeight);
    drawWater();
    drawShore();
    drawFoam();
    p.pop();
    status.hidden = true;
  };
}

for (const host of document.querySelectorAll('[data-night-tide]')) {
  if (typeof window.p5 === 'function') {
    new window.p5(p => nightTide(p, host), host);
  } else {
    host.querySelector('.art-status').textContent = '作品载入失败。请检查网络后刷新。';
  }
}
