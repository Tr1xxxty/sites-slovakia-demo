// Burger po vrstvách: vrstvy z fotografie sa pri posúvaní poskladajú na seba.
// LAYERS: [meno, x, y, šírka, výška] v pixeloch pôvodnej fotografie (vypĺňa build).
const Episode = {
  caps: [
    ['Všetko pekne po vrstvách', 'Žemľa, zelenina, slanina, syr, mäso, paradajka, šalát. Posúvajte ďalej.'],
    ['Šiesty Hriech', 'Hovädzie mäso, dvojitá slanina, čedar, vajce, smažená cibuľka a domáca omáčka. 14,60 €<sup class="star">*</sup>'],
    ['A teraz zahryznúť', 'Vyzdvihnite si ho na Hornopotočnej alebo si nechajte doviezť cez Wolt.'],
  ],
  html() {
    return `<section class="episode stack" style="height:420vh">
      <div class="stage">
        <div class="pile" role="img" aria-label="Vrstvy burgera sa skladajú na seba">${LAYERS.map(([n], i) => `<img src="assets/img/l_${n}.webp" alt="" style="z-index:${20 - i}">`).join('')}</div>
        <div class="caps">${this.caps.map(([h, p], i) => `<div class="cap"><h2>${h}</h2><p>${p}</p>${i === 2 ? '<a class="btn main" href="#/product/hriech">Chcem ho</a>' : ''}</div>`).join('')}</div>
        <p class="illu">Ilustračná fotografia</p>
      </div></section>`;
  },
  run(el) {
    const pile = el.querySelector('.pile'), imgs = [...pile.children], caps = [...el.querySelectorAll('.cap')];
    const W = 640, mid = 930;
    // cieľové (zložené) polohy horného okraja vrstiev
    const tops = [], overlap = [0, .8, .72, .76, .74, .68, .62];
    let y = 0;
    LAYERS.forEach(([, , , , h], i) => { if (i) y -= h * overlap[i] * 1; tops.push(y); y += h; });
    const stackH = y, fullH = LAYERS[6][2] + LAYERS[6][4] - LAYERS[0][2];
    return onProgress(el, p => {
      const phone = innerWidth < 700;
      const s = Math.min(innerHeight * (phone ? .52 : .86) / fullH, innerWidth * (phone ? .9 : .42) / W);
      const k = ease(clamp01((p - .08) / .66));
      const H = fullH + (stackH - fullH) * k;
      imgs.forEach((im, i) => {
        const [, x, y0, w, h] = LAYERS[i];
        const from = y0 - LAYERS[0][2], top = from + (tops[i] - from) * k - H / 2;
        const sway = (1 - k) * Math.sin(p * 9 + i) * 26;
        im.style.cssText += `;width:${w * s}px;height:${h * s}px;transform:translate(${(x - mid + sway) * s}px,${top * s}px) rotate(${(1 - k) * Math.sin(i * 2.4 + p * 5) * 5}deg)`;
      });
      pile.style.scale = 1 + .12 * ease(clamp01((p - .8) / .2));
      const at = p < .34 ? 0 : p < .72 ? 1 : 2;
      caps.forEach((c, i) => c.classList.toggle('on', i === at));
    });
  },
};
