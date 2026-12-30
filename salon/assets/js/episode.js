// Štyri živly: každý živel sa rozleje cez predchádzajúci, keď posúvate stránku.
const Episode = {
  parts: [
    ['Voda', 'el-voda', '#0f3b47', 'Obnova vlasov', 'Umytie, výživa a regenerácia pre vlasy, ktoré potrebujú pauzu.', 'obnova'],
    ['Oheň', 'el-ohen', '#5a1f12', 'Mikromelír a tónovanie', 'Jemné pramienky a teplý či chladný odtieň podľa toho, čo vám pristane.', 'melir'],
    ['Vzduch', 'el-vzduch', '#2f3b52', 'Styling', 'Fúkaná a tvar, s ktorým sa chce ísť medzi ľudí.', 'styling'],
    ['Zem', 'el-zem', '#3a3220', 'Starostlivosť doma', 'Odporúčané prípravky si môžete kúpiť priamo v salóne.', 'produkty'],
  ],
  html() {
    return `<section class="episode elements" style="height:460vh"><div class="stage">
      ${this.parts.map(([el, img, c, h, p, id]) => `<article class="el" style="--c:${c}">
        <img src="assets/img/${img}.webp" alt="">
        <p class="el-name">${el}</p><div class="el-text"><h2>${h}</h2><p>${p}</p>${id === 'produkty' ? `<a class="btn" href="#/product/${id}">Vybrať</a>` : ''}</div></article>`).join('')}
      <p class="illu">Ilustračné fotografie</p></div></section>`;
  },
  run(el) {
    const parts = [...el.querySelectorAll('.el')], n = parts.length;
    return onProgress(el, p => {
      const q = p * (n - 1) * 1.06;
      parts.forEach((a, i) => {
        const k = i === 0 ? 1 : ease(clamp01((q - (i - 1) - .25) / .75));
        a.style.clipPath = `circle(${k * 150}% at ${i % 2 ? '82% 78%' : '18% 24%'})`;
        a.style.pointerEvents = k > .5 ? 'auto' : 'none';
        a.inert = k <= .5 || (i < n - 1 && ease(clamp01((q - i - .25) / .75)) > .5);
        a.querySelector('img').style.transform = `scale(${1.18 - .16 * clamp01(q - i + 1)})`;
        a.querySelector('.el-name').style.transform = `translateX(${(1 - clamp01((q - i + 1))) * (i % 2 ? 30 : -30)}vw)`;
      });
    });
  },
};
