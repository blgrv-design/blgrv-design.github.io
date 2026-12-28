// Переход между страницами: логотип и обложка (или предмет с полки) перелетают на своё место в кейсе.
// Обычный скрипт в <head>: pagereveal срабатывает раньше модулей. Где переходов нет, страница просто открывается.
(() => {
  const shown = el => {
    const r = el?.getBoundingClientRect();
    return r && r.width && r.bottom > 0 && r.top < innerHeight ? el : null;
  };
  const parts = url => {
    const path = new URL(url).pathname, hero = document.querySelector('.case-hero'), next = shown(document.querySelector(`.next[href="${path}"] .pic`));
    if (next) return { cover: next };
    if (hero) return { logo: hero.querySelector('h1 img') ?? hero.querySelector('h1'), cover: hero.querySelector('.cover:not([hidden])') };
    const world = document.querySelector(`.world a[href="${path}"]`)?.closest('.world');
    return shown(world?.querySelector('.text'))
      ? { logo: world.querySelector('h2 img') ?? world.querySelector('h2'), cover: world.querySelector('.media > video, .frames, .silk') }
      : { cover: document.querySelector(`.item[data-href="${path}"], .tiles a[href="${path}"] .pic`) };
  };
  const mark = (vt, url) => {
    if (!vt || !url) return;
    const named = Object.entries(parts(url)).filter(([, el]) => shown(el));
    named.forEach(([name, el]) => { el.style.viewTransitionName = name; });
    vt.finished.finally(() => named.forEach(([, el]) => { el.style.viewTransitionName = ''; }));
  };
  const place = 'y' + location.pathname;
  addEventListener('pageswap', e => {
    sessionStorage.setItem(place, scrollY);
    mark(e.viewTransition, e.activation?.entry.url);
  });
  addEventListener('pagereveal', e => {
    const from = window.navigation?.activation;
    // «назад»: браузер вернёт прокрутку уже после снимка, поэтому ставим её сами
    if (e.viewTransition && from?.navigationType === 'traverse' && !scrollY) scrollTo({ top: sessionStorage.getItem(place) ?? 0, behavior: 'instant' });
    mark(e.viewTransition, from?.from?.url);
  });
})();
