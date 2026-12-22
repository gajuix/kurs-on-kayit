// Açık / koyu görünüm. Seçim yalnız bu cihazda saklanır; seçim yoksa telefonun ayarına uyar.
// Sayfa çizilmeden çalışsın diye <head> içinde, stil dosyasından önce yüklenir.
(() => {
  const b = document.currentScript.dataset;
  const sistem = matchMedia('(prefers-color-scheme: dark)');
  let secim = 'oto';
  try { secim = localStorage.getItem(b.anahtar) || 'oto'; } catch { /* depolama kapalı */ }
  const uygula = () => {
    const koyu = secim === 'koyu' || (secim === 'oto' && sistem.matches);
    document.documentElement.dataset.tema = koyu ? 'koyu' : 'acik';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', koyu ? b.koyu : b.acik);
  };
  sistem.addEventListener('change', uygula);
  uygula();
  window.TEMA = {
    get secim() { return secim; },
    get koyu() { return document.documentElement.dataset.tema === 'koyu'; },
    sec(s) {
      secim = ['acik', 'koyu'].includes(s) ? s : 'oto';
      try { if (secim === 'oto') localStorage.removeItem(b.anahtar); else localStorage.setItem(b.anahtar, secim); } catch { /* depolama kapalı */ }
      uygula();
    }
  };
})();
