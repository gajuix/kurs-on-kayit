// Kurs Ön Kayıt - tanıtım sayfası ile panelin ortak kodu.
// Demo: veriler bu cihazın tarayıcısında (localStorage) durur.
// Canlı: config.js içinde window.KURS_API = 'api.php' olur.

export const DEMO = !window.KURS_API;
const DEMO_ANAHTAR = 'kurs-basvuru-demo-v3';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const telRakam = (t) => { let d = String(t || '').replace(/\D/g, ''); if (d.startsWith('90') && d.length === 12) d = d.slice(2); if (d.startsWith('0')) d = d.slice(1); return d; };
export const telGecerli = (t) => /^5\d{9}$/.test(telRakam(t)) || /^[234]\d{9}$/.test(telRakam(t));
export const telGoster = (t) => { const d = telRakam(t); return d.length === 10 ? `0${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}` : String(t || ''); };
export const telWa = (t) => '90' + telRakam(t);

export const DURUMLAR = { yeni: 'Yeni', arandi: 'Ulaşıldı', kayit: 'Kayıt oldu', vazgecti: 'Vazgeçti' };
export const VARSAYILAN_SABLON = 'Merhaba {ad}, {kurs} için {ders} ön kaydınızı aldık. Ayrıntıları konuşmak için ne zaman arayabiliriz?';

export function bosAyarlar() {
  return {
    kurs: { ad: '', baslik: '', altBaslik: '', tanitim: '', adres: '', telefon: '', whatsapp: '', instagram: '', saat: '' },
    sorumlu: { unvan: '', adres: '', eposta: '' },
    sablon: VARSAYILAN_SABLON
  };
}

// Demo fotoğrafları Unsplash'ten (Unsplash Lisansı, ücretsiz kullanım). Canlı sürümde kurs kendi fotoğrafını yükler.
const us = (id, w = 800, h = 500) => `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&auto=format&q=70`;

function ornekVeri() {
  const d = (ad, gunSaat, yas, aciklama, ek = {}) => ({ id: yeniId(), ad, gunSaat, yas, aciklama, ucret: '', acik: true, ...ek });
  const dersler = [
    d('Gitar', 'Salı ve Perşembe 18:00 - 19:00', '10 yaş ve üstü', 'Başlangıç grubu, en fazla 6 kişi. Gitar yoksa ilk ay kursun gitarıyla çalışılır.', { foto: us('photo-1758524944402-1903b38f848f') }),
    d('Piyano', 'Hafta içi, öğrenciye göre saat', '7 yaş ve üstü', 'Birebir ders, haftada bir gün 45 dakika.', { foto: us('photo-1519076976365-9c64dbd98317') }),
    d('Resim', 'Cumartesi 10:00 - 12:00', '7 - 12 yaş', 'Karakalem, suluboya ve akrilik. Malzeme kurstan.', { foto: us('photo-1771765754567-e7b5bbf6a3b3') }),
    d('Bale', 'Çarşamba ve Cumartesi 14:00 - 15:00', '5 - 9 yaş', 'Temel bale, esneklik ve ritim.', { foto: us('photo-1685339009948-d807094b1457') }),
    d('Keman', 'Pazartesi 17:00 - 18:00', '8 yaş ve üstü', 'Birebir ders.', { acik: false })
  ];
  const onAd = ['Zeynep', 'Mehmet', 'Elif', 'Can', 'Ayşe', 'Burak', 'Selin', 'Emre', 'Deniz', 'Ece', 'Murat', 'Gizem'];
  const soyAd = ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Aydın', 'Arslan', 'Doğan', 'Kılıç', 'Öztürk'];
  const cocuk = ['Defne', 'Arda', 'Mira', 'Kerem', 'Lina', 'Ege', 'Asya', 'Aras'];
  const durumlar = ['yeni', 'yeni', 'yeni', 'arandi', 'arandi', 'kayit', 'kayit', 'kayit', 'vazgecti', 'yeni', 'arandi', 'kayit'];
  const notlar = ['', '', 'Hafta sonu daha uygun', '', 'Daha önce 1 yıl çaldı', '', 'Kardeşi de gelebilir', ''];
  const simdi = Date.now();
  const basvurular = durumlar.map((durum, i) => {
    const ders = dersler[i % 4];
    const cocukIcin = ders.ad === 'Resim' || ders.ad === 'Bale' || i % 3 === 0;
    const saatOnce = (i * 19 + 3) % 230 + i * 4;
    return {
      id: yeniId() + i,
      tarih: new Date(simdi - saatOnce * 3600 * 1000).toISOString(),
      ad: `${onAd[i % onAd.length]} ${soyAd[(i * 3) % soyAd.length]}`,
      tel: `0555000${String(1101 + i * 37).padStart(4, '0')}`,
      dersId: ders.id,
      dersAd: ders.ad,
      kimIcin: cocukIcin ? 'cocugum' : 'kendim',
      ogrenciAd: cocukIcin ? cocuk[i % cocuk.length] : '',
      yas: cocukIcin ? String(5 + (i % 6)) : '',
      not: notlar[i % notlar.length],
      durum,
      panelNot: durum === 'arandi' ? 'Cuma tekrar aranacak' : durum === 'vazgecti' ? 'Saatler uymadı' : '',
      guncelleme: new Date(simdi - saatOnce * 1800 * 1000).toISOString()
    };
  }).sort((a, b) => b.tarih.localeCompare(a.tarih));
  // En yeni iki başvuru "yeni" dursun.
  basvurular[0].durum = 'yeni'; basvurular[0].panelNot = '';
  basvurular[1].durum = 'yeni'; basvurular[1].panelNot = '';
  return {
    ayarlar: {
      kurs: {
        ad: 'Örnek Müzik ve Sanat Kursu',
        kapak: us('photo-1519076976365-9c64dbd98317', 1400, 1200),
        baslik: 'Çalmayı burada öğrenin',
        altBaslik: 'Birebir ve en fazla 6 kişilik dersler. Çocuklar ve yetişkinler için müzik, resim ve bale.',
        tanitim: 'Daha önce hiç çalmamış olanlarla da başlıyoruz. Seviyeyi ve saati telefonda birlikte konuşuruz.',
        adres: 'Örnek Mah. Örnek Sok. No: 1',
        telefon: '',
        whatsapp: '',
        instagram: '',
        saat: 'Hafta içi 10:00 - 20:00, Cumartesi 10:00 - 17:00'
      },
      sorumlu: { unvan: 'Örnek Müzik ve Sanat Kursu', adres: 'Örnek Mah. Örnek Sok. No: 1', eposta: '' },
      sablon: VARSAYILAN_SABLON
    },
    dersler,
    basvurular
  };
}

function demoOku() {
  try {
    const v = JSON.parse(localStorage.getItem(DEMO_ANAHTAR) || 'null');
    if (v && Array.isArray(v.dersler) && Array.isArray(v.basvurular)) return v;
  } catch { /* bozuksa yeniden kur */ }
  const v = ornekVeri();
  localStorage.setItem(DEMO_ANAHTAR, JSON.stringify(v));
  return v;
}
function demoYaz(v) {
  try { localStorage.setItem(DEMO_ANAHTAR, JSON.stringify(v)); }
  catch { throw new Error('Bu cihazda yer kalmadı.'); }
}

// ---------- Tanıtım sayfası ----------
export async function siteOku() {
  if (DEMO) {
    const v = demoOku();
    return { ayarlar: v.ayarlar, dersler: v.dersler.filter((d) => d.acik) };
  }
  const r = await fetch(`${window.KURS_API}?action=site`, { cache: 'no-store' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.hata) throw new Error(j.hata || 'Sayfa yüklenemedi');
  return j;
}

export async function basvuruGonder(b) {
  if (DEMO) {
    const v = demoOku();
    const ders = v.dersler.find((d) => d.id === b.dersId);
    if (!ders || !ders.acik) throw new Error('Bu ders şu an ön kayda kapalı.');
    const simdi = new Date().toISOString();
    const { web, ...temiz } = b; // web: robotları yakalayan gizli alan
    v.basvurular.unshift({ ...temiz, id: yeniId(), dersAd: ders.ad, tarih: simdi, durum: 'yeni', panelNot: '', guncelleme: simdi });
    demoYaz(v);
    return;
  }
  let r;
  try {
    r = await fetch(`${window.KURS_API}?action=basvur`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  } catch { throw new Error('İnternet bağlantısı yok. Bağlantınızı kontrol edip tekrar deneyin.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.hata) throw new Error(j.hata || 'Ön kayıt gönderilemedi. Lütfen tekrar deneyin.');
}

// ---------- Panel depoları ----------
const TUR_ALAN = { ders: 'dersler', basvuru: 'basvurular' };

export class YerelDepo {
  constructor() { this.demo = true; }
  async yukle() { return demoOku(); }
  async kaydet(tur, obj) {
    const v = demoOku();
    if (tur === 'ayarlar') v.ayarlar = obj;
    else {
      const liste = v[TUR_ALAN[tur]];
      const i = liste.findIndex((x) => x.id === obj.id);
      if (i >= 0) liste[i] = obj; else liste.push(obj);
    }
    demoYaz(v);
  }
  async sil(tur, id) { const v = demoOku(); v[TUR_ALAN[tur]] = v[TUR_ALAN[tur]].filter((x) => x.id !== id); demoYaz(v); }
  async sirala(idler) { const v = demoOku(); v.dersler.sort((a, b) => idler.indexOf(a.id) - idler.indexOf(b.id)); v.dersler.forEach((d, i) => { d.sira = i; }); demoYaz(v); }
  async degistiMi() { return false; }
  async fotoYukle(dataUrl) { return dataUrl; }
  async sifirla() { localStorage.removeItem(DEMO_ANAHTAR); }
}

export class ApiDepo {
  constructor(url) {
    this.demo = false;
    this.url = url;
    this.token = localStorage.getItem('kurs-token') || '';
    this.surum = null;
  }
  async istek(action, govde) {
    let r;
    try {
      r = await fetch(`${this.url}?action=${encodeURIComponent(action)}`, {
        method: govde ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json', 'X-Token': this.token },
        body: govde ? JSON.stringify(govde) : undefined,
        cache: 'no-store'
      });
    } catch {
      throw new Error('İnternet bağlantısı yok ya da sunucuya ulaşılamadı.');
    }
    const j = await r.json().catch(() => ({ hata: 'Sunucudan beklenmeyen cevap geldi.' }));
    if (r.status === 401) { const e = new Error(j.hata || 'Giriş gerekli'); e.giris = true; throw e; }
    if (!r.ok || j.hata) throw new Error(j.hata || `Sunucu hatası (${r.status})`);
    return j;
  }
  _token(t) { this.token = t; localStorage.setItem('kurs-token', t); }
  durum() { return this.istek('durum'); }
  async kurulum(sifre) { const j = await this.istek('kurulum', { sifre }); this._token(j.token); }
  async giris(sifre) { const j = await this.istek('giris', { sifre }); this._token(j.token); }
  async cikis() { try { await this.istek('cikis', {}); } finally { this._token(''); } }
  async sifreDegistir(eski, yeni) { await this.istek('sifre', { eski, yeni }); }
  async yukle() {
    const j = await this.istek('yukle');
    this.surum = j.surum;
    const v = j.veri;
    if (!v.ayarlar) v.ayarlar = bosAyarlar();
    return v;
  }
  async kaydet(tur, obj) { const j = await this.istek('kaydet', { tur, obj }); this.surum = j.surum; }
  async sil(tur, id) { const j = await this.istek('sil', { tur, id }); this.surum = j.surum; }
  async sirala(idler) { const j = await this.istek('sirala', { idler }); this.surum = j.surum; }
  async degistiMi() { const j = await this.istek('surum'); return j.surum !== this.surum; }
  async fotoYukle(dataUrl) { const j = await this.istek('foto', { veri: dataUrl }); return j.yol; }
}
