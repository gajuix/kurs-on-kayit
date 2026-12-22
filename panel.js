import { DEMO, YerelDepo, ApiDepo, esc, yeniId, telGoster, telRakam, telWa, DURUMLAR, VARSAYILAN_SABLON, bosAyarlar } from './ortak.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const kucukHarf = (s) => String(s || '').toLocaleLowerCase('tr');
const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const pad = (n) => String(n).padStart(2, '0');

let depo;
let V;                 // { ayarlar, dersler, basvurular }
let gorunum = 'basvuru';
let filtre = 'yeni';
let dersFiltre = '';
let arama = '';

function bildir(metin, hata = false) {
  const t = $('#bildirim');
  const dlg = $('#sayfa');
  (dlg.open ? dlg : document.body).appendChild(t);
  t.textContent = metin;
  t.classList.toggle('hata', hata);
  t.hidden = false;
  clearTimeout(bildir.z);
  bildir.z = setTimeout(() => { t.hidden = true; }, hata ? 4200 : 2400);
}

async function yap(fn, mesaj) {
  try {
    await fn();
    if (mesaj) bildir(mesaj);
    return true;
  } catch (e) {
    if (e.giris) { girisEkrani(true, 'Oturum kapanmış, tekrar giriş yapın.'); return false; }
    bildir(e.message || 'Kaydedilemedi', true);
    return false;
  }
}

function zaman(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const simdi = new Date();
  const gunFark = Math.round((new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  const saat = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (gunFark === 0) return `bugün ${saat}`;
  if (gunFark === 1) return `dün ${saat}`;
  if (gunFark < 7) return `${gunFark} gün önce`;
  return `${d.getDate()} ${AYLAR[d.getMonth()]}${d.getFullYear() !== simdi.getFullYear() ? ' ' + d.getFullYear() : ''}`;
}

const dersBul = (id) => V.dersler.find((d) => d.id === id);
const basvuruBul = (id) => V.basvurular.find((b) => b.id === id);
const dersAdi = (b) => dersBul(b.dersId)?.ad || b.dersAd || 'Ders silinmiş';

function sayfaAc(html) {
  const dlg = $('#sayfa');
  $('.sheet-ic', dlg).innerHTML = html;
  if (!dlg.open) dlg.showModal();
  $('.sheet-ic', dlg).scrollTop = 0;
  $$('[data-kapat]', dlg).forEach((b) => b.addEventListener('click', () => dlg.close()));
  return dlg;
}

// ---------- Üst ve alt ----------
function ciz() {
  const yeniSayi = V.basvurular.filter((b) => b.durum === 'yeni').length;
  $('#ust').innerHTML = `
    <div class="ust-satir">
      <div><div class="isletme">Ön kayıt paneli</div><h1>${esc(V.ayarlar.kurs?.ad || 'Kurs')}</h1></div>
      <a class="btn kucuk-btn" href="index.html">Sayfayı gör</a>
    </div>`;
  $('#alt').hidden = false;
  $$('#alt button').forEach((b) => {
    b.classList.toggle('secili', b.dataset.git === gorunum);
    if (b.dataset.git === 'basvuru') b.dataset.sayi = yeniSayi ? String(yeniSayi) : '';
  });
  if (gorunum === 'basvuru') basvuruGorunum();
  else if (gorunum === 'ders') dersGorunum();
  else ayarGorunum();
}

// ---------- Ön kayıtlar ----------
function basvuruGorunum() {
  const say = (d) => V.basvurular.filter((b) => !dersFiltre || b.dersId === dersFiltre).filter((b) => d === 'tumu' || b.durum === d).length;
  $('#ana').innerHTML = `
    <div class="filtre" role="tablist">
      ${['yeni', 'arandi', 'kayit', 'vazgecti', 'tumu'].map((d) => `<button type="button" data-filtre="${d}" class="${filtre === d ? 'secili' : ''}">${d === 'tumu' ? 'Tümü' : DURUMLAR[d]}<b>${say(d)}</b></button>`).join('')}
    </div>
    <div class="araclar">
      <select id="ders-filtre" aria-label="Derse göre"><option value="">Bütün dersler</option>${V.dersler.map((d) => `<option value="${esc(d.id)}" ${d.id === dersFiltre ? 'selected' : ''}>${esc(d.ad)}</option>`).join('')}</select>
      <input type="search" id="ara" placeholder="Ad ya da telefon" value="${esc(arama)}" autocomplete="off">
    </div>
    <ul class="basvuru-liste" id="liste"></ul>
    ${filtre === 'yeni' && say('yeni') ? '<p class="ipucu-ust">Ulaştığınız kişiyi açıp durumunu <b>Ulaşıldı</b> yapın; liste temiz kalır.</p>' : ''}`;
  listeCiz();
  $$('[data-filtre]').forEach((b) => b.addEventListener('click', () => { filtre = b.dataset.filtre; basvuruGorunum(); }));
  $('#ders-filtre').addEventListener('change', (e) => { dersFiltre = e.target.value; basvuruGorunum(); });
  $('#ara').addEventListener('input', (e) => { arama = e.target.value; listeCiz(); });
}

function listeCiz() {
  const q = kucukHarf(arama.trim());
  const qTel = telRakam(arama);
  const liste = V.basvurular
    .filter((b) => filtre === 'tumu' || b.durum === filtre)
    .filter((b) => !dersFiltre || b.dersId === dersFiltre)
    .filter((b) => !q || kucukHarf(b.ad).includes(q) || kucukHarf(b.ogrenciAd).includes(q) || (qTel.length >= 3 && telRakam(b.tel).includes(qTel)))
    .sort((a, b) => b.tarih.localeCompare(a.tarih));
  $('#liste').innerHTML = liste.length ? liste.map((b) => `
    <li><button type="button" class="b-satir ${b.durum === 'yeni' ? 'yeni' : ''}" data-b="${esc(b.id)}">
      <b>${esc(b.ad)}</b>
      <small>${esc(dersAdi(b))}${b.kimIcin === 'cocugum' ? ` · ${esc(b.ogrenciAd)}${b.yas ? ', ' + esc(b.yas) + ' yaş' : ''}` : ''}</small>
      <small>${esc(zaman(b.tarih))}${b.panelNot ? ' · ' + esc(b.panelNot) : ''}</small>
      ${filtre === 'tumu' ? `<span class="rozet d-${esc(b.durum)}">${esc(DURUMLAR[b.durum] || b.durum)}</span>` : ''}
    </button><a class="b-ara" href="tel:0${esc(telRakam(b.tel))}" aria-label="${esc(b.ad)} kişisini ara">Ara</a></li>`).join('')
    : `<li class="bos">${q ? 'Aramaya uyan ön kayıt yok.' : filtre === 'yeni' ? 'Yeni ön kayıt yok.' : 'Bu listede kimse yok.'}</li>`;
  $$('#liste [data-b]').forEach((b) => b.addEventListener('click', () => basvuruSayfa(b.dataset.b)));
}

function mesajMetni(b) {
  const sablon = V.ayarlar.sablon || VARSAYILAN_SABLON;
  const ilkAd = String(b.ad || '').trim().split(/\s+/)[0] || '';
  return sablon
    .replaceAll('{ad}', ilkAd)
    .replaceAll('{ders}', dersAdi(b))
    .replaceAll('{kurs}', V.ayarlar.kurs?.ad || '')
    .replaceAll('{ogrenci}', b.ogrenciAd || '');
}

function basvuruSayfa(id) {
  const b = basvuruBul(id);
  if (!b) return;
  const tel = telRakam(b.tel);
  const dlg = sayfaAc(`
    <div class="sheet-bas"><h2>Ön kayıt</h2><button type="button" class="kapat" data-kapat aria-label="Kapat">×</button></div>
    <div class="detay-kart">
      <div class="ust"><h3>${esc(b.ad)}</h3><span class="rozet d-${esc(b.durum)}">${esc(DURUMLAR[b.durum])}</span></div>
      <div class="bilgi-satir"><span>Telefon</span><a class="tel-link" href="tel:0${esc(tel)}">${esc(telGoster(b.tel))}</a></div>
      <div class="bilgi-satir"><span>Ders</span><b>${esc(dersAdi(b))}</b></div>
      ${b.kimIcin === 'cocugum' ? `<div class="bilgi-satir"><span>Öğrenci</span><span>${esc(b.ogrenciAd)}${b.yas ? ', ' + esc(b.yas) + ' yaş' : ''} (veli başvurdu)</span></div>` : ''}
      <div class="bilgi-satir"><span>Geldiği zaman</span><span>${esc(zaman(b.tarih))}</span></div>
      ${b.not ? `<div class="bilgi-satir"><span>Notu</span><span>${esc(b.not)}</span></div>` : ''}
    </div>
    <div class="iletisim">
      <a class="btn ana" href="tel:0${esc(tel)}">Ara</a>
      <button type="button" class="btn wa" id="wa">WhatsApp yaz</button>
    </div>
    <h3>Durum</h3>
    <div class="durum-sec">${Object.entries(DURUMLAR).map(([k, ad]) => `<button type="button" data-durum="${k}" class="${b.durum === k ? 'secili' : ''}">${ad}</button>`).join('')}</div>
    <h3>Not (sadece siz görürsünüz)</h3>
    <textarea id="panel-not" rows="2" maxlength="300" placeholder="ör. Cuma tekrar aranacak">${esc(b.panelNot || '')}</textarea>
    <div class="dugmeler"><button type="button" class="btn" id="not-kaydet">Notu kaydet</button></div>
    <button type="button" class="btn tehlike-cizgi genis" id="sil">Ön kaydı sil</button>`);

  $('#wa', dlg).addEventListener('click', () => {
    const metin = mesajMetni(b);
    if (depo.demo) {
      sayfaAc(`
        <div class="sheet-bas"><h2>WhatsApp mesajı</h2><button type="button" class="kapat" data-kapat aria-label="Kapat">×</button></div>
        <p class="kucuk">Gerçek kullanımda bu düğme WhatsApp'ı ${esc(telGoster(b.tel))} numarasına bu mesaj yazılı olarak açar; siz sadece gönder'e basarsınız. Demoda numaralar hayali olduğu için mesaj burada gösteriliyor.</p>
        <div class="wa-onizleme"><div class="wa-balon">${esc(metin)}</div></div>
        <div class="dugmeler"><button type="button" class="btn" id="geri">Geri dön</button></div>`);
      $('#geri').addEventListener('click', () => basvuruSayfa(id));
      return;
    }
    window.open(`https://wa.me/${telWa(b.tel)}?text=${encodeURIComponent(metin)}`, '_blank', 'noopener');
  });
  $$('[data-durum]', dlg).forEach((btn) => btn.addEventListener('click', async () => {
    if (b.durum === btn.dataset.durum) return;
    const yeni = { ...b, durum: btn.dataset.durum, guncelleme: new Date().toISOString() };
    if (await yap(() => depo.kaydet('basvuru', yeni), `${b.ad}: ${DURUMLAR[yeni.durum]}`)) {
      Object.assign(b, yeni);
      basvuruSayfa(id);
      ciz();
    }
  }));
  $('#not-kaydet', dlg).addEventListener('click', async () => {
    const yeni = { ...b, panelNot: $('#panel-not', dlg).value.trim(), guncelleme: new Date().toISOString() };
    if (await yap(() => depo.kaydet('basvuru', yeni), 'Not kaydedildi')) { Object.assign(b, yeni); ciz(); }
  });
  const sil = $('#sil', dlg);
  sil.addEventListener('click', async () => {
    if (!sil.dataset.emin) { sil.dataset.emin = '1'; sil.textContent = 'Emin misiniz? Silmek için tekrar basın'; sil.classList.add('tehlike'); return; }
    if (await yap(() => depo.sil('basvuru', id), `${b.ad} silindi`)) {
      V.basvurular = V.basvurular.filter((x) => x.id !== id);
      dlg.close();
      ciz();
    }
  });
}

// ---------- Dersler ----------
function dersGorunum() {
  const say = (id, d) => V.basvurular.filter((b) => b.dersId === id && (!d || b.durum === d)).length;
  $('#ana').innerHTML = `
    <p class="ipucu-ust">Burada yazanlar tanıtım sayfasında görünür. Kontenjanı dolan dersi <b>ön kayda kapalı</b> yapın; sayfadan kalkar, eski ön kayıtlar silinmez.</p>
    <section class="kart kat-kart">
      ${V.dersler.length ? V.dersler.map((d, i) => `
        <div class="ders-satir" data-d="${esc(d.id)}">
          <button type="button" class="u-ad" data-duzenle>${d.foto ? `<img src="${esc(d.foto)}" alt="" loading="lazy">` : ''}<span><b>${esc(d.ad)}</b>
            <small>${d.acik ? '' : '<span class="kapali-not">Ön kayda kapalı · </span>'}${esc(d.gunSaat || '')}</small>
            <small class="sayilar">${say(d.id)} ön kayıt · ${say(d.id, 'kayit')} kayıt oldu · ${say(d.id, 'yeni')} yeni</small></span></button>
          <button type="button" class="ikon" data-tasi="-1" aria-label="Yukarı taşı" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="ikon" data-tasi="1" aria-label="Aşağı taşı" ${i === V.dersler.length - 1 ? 'disabled' : ''}>↓</button>
        </div>`).join('') : '<p class="bos-not">Henüz ders yok.</p>'}
    </section>
    <button type="button" class="btn genis" id="ders-ekle">+ Ders ekle</button>`;
  $$('[data-duzenle]').forEach((b) => b.addEventListener('click', () => dersSayfa(b.closest('[data-d]').dataset.d)));
  $('#ders-ekle').addEventListener('click', () => dersSayfa(null));
  $$('[data-tasi]').forEach((b) => b.addEventListener('click', async () => {
    const i = V.dersler.findIndex((d) => d.id === b.closest('[data-d]').dataset.d);
    const j = i + Number(b.dataset.tasi);
    if (j < 0 || j >= V.dersler.length) return;
    const yeniSira = V.dersler.map((d) => d.id);
    [yeniSira[i], yeniSira[j]] = [yeniSira[j], yeniSira[i]];
    if (await yap(() => depo.sirala(yeniSira), 'Sıralama kaydedildi')) {
      V.dersler.sort((a, c) => yeniSira.indexOf(a.id) - yeniSira.indexOf(c.id));
      V.dersler.forEach((d, n) => { d.sira = n; });
      dersGorunum();
    }
  }));
}

function fotoKucult(dosya, maks, kalite) {
  return new Promise((ok, no) => {
    const img = new Image();
    const url = URL.createObjectURL(dosya);
    img.onload = () => {
      const o = Math.min(1, maks / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * o);
      c.height = Math.round(img.naturalHeight * o);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', kalite));
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('Bu fotoğraf açılamadı. JPG ya da PNG deneyin.')); };
    img.src = url;
  });
}

// Fotoğraf seçme alanı: kutu, başlangıç değeri, düğme yazısı, en büyük kenar (px). Seçileni get() verir.
function fotoAlani(kutu, ilk, yazi, maks) {
  let foto = ilk || '';
  const ciz = () => {
    kutu.innerHTML = foto
      ? `<div class="foto-on"><img src="${esc(foto)}" alt=""><div><label class="btn kucuk-btn">Değiştir<input type="file" accept="image/*" hidden></label><button type="button" class="btn kucuk-btn tehlike-cizgi" data-kaldir>Kaldır</button></div></div>`
      : `<label class="btn genis kesik">${yazi}<input type="file" accept="image/*" hidden></label>`;
    kutu.querySelector('input[type=file]').addEventListener('change', async (e) => {
      const d = e.target.files && e.target.files[0];
      if (!d) return;
      kutu.innerHTML = '<p class="kucuk">Fotoğraf hazırlanıyor…</p>';
      try { foto = await depo.fotoYukle(await fotoKucult(d, depo.demo ? maks * 0.65 : maks, depo.demo ? 0.7 : 0.8)); }
      catch (err) { bildir(err.message, true); }
      ciz();
    });
    kutu.querySelector('[data-kaldir]')?.addEventListener('click', () => { foto = ''; ciz(); });
  };
  ciz();
  return { get: () => foto };
}

function dersSayfa(id) {
  const yeni = !id;
  const d = yeni ? { id: yeniId(), ad: '', gunSaat: '', yas: '', ucret: '', aciklama: '', acik: true, sira: V.dersler.length } : { ...dersBul(id) };
  const adet = yeni ? 0 : V.basvurular.filter((b) => b.dersId === id).length;
  const dlg = sayfaAc(`
    <div class="sheet-bas"><h2>${yeni ? 'Yeni ders' : 'Dersi düzenle'}</h2><button type="button" class="kapat" data-kapat aria-label="Kapat">×</button></div>
    <form class="form" id="ders-form" novalidate>
      <div class="alan"><label for="d-ad">Ders adı</label><input id="d-ad" value="${esc(d.ad)}" maxlength="60" placeholder="ör. Gitar" autocomplete="off"></div>
      <div class="alan"><label for="d-gun">Gün ve saat</label><input id="d-gun" value="${esc(d.gunSaat)}" maxlength="80" placeholder="ör. Salı ve Perşembe 18:00 - 19:00"></div>
      <div class="alan"><label for="d-yas">Kimler için</label><input id="d-yas" value="${esc(d.yas)}" maxlength="60" placeholder="ör. 7 - 12 yaş, başlangıç"></div>
      <div class="alan"><label for="d-ucret">Ücret (isteğe bağlı, boş kalırsa sayfada görünmez)</label><input id="d-ucret" value="${esc(d.ucret)}" maxlength="60" placeholder="ör. Aylık 2.000 TL"></div>
      <div class="alan"><label for="d-aciklama">Açıklama (isteğe bağlı)</label><textarea id="d-aciklama" rows="3" maxlength="300">${esc(d.aciklama)}</textarea></div>
      <div class="alan"><label>Fotoğraf (isteğe bağlı)</label><div id="d-foto"></div></div>
      <label class="anahtar"><input type="checkbox" id="d-acik" ${d.acik ? 'checked' : ''}> Ön kayda açık (sayfada görünür)</label>
      <div class="uyarilar" id="d-uyari"></div>
      <div class="dugmeler"><button type="submit" class="btn ana">${yeni ? 'Dersi ekle' : 'Kaydet'}</button></div>
      ${yeni ? '' : `<button type="button" class="btn tehlike-cizgi genis" id="d-sil">Dersi sil</button>
      ${adet ? `<p class="kucuk">Bu derse ait ${adet} ön kayıt silinmez; listede ders adıyla kalır.</p>` : ''}`}
    </form>`);
  const dFoto = fotoAlani($('#d-foto', dlg), d.foto, 'Fotoğraf ekle', 1200);
  $('#ders-form', dlg).addEventListener('submit', async (e) => {
    e.preventDefault();
    const ad = $('#d-ad', dlg).value.trim();
    if (!ad) { $('#d-uyari', dlg).innerHTML = '<div class="uyari-kutu hata">Ders adını yazın.</div>'; return; }
    const kayit = { ...d, ad, gunSaat: $('#d-gun', dlg).value.trim(), yas: $('#d-yas', dlg).value.trim(), ucret: $('#d-ucret', dlg).value.trim(), aciklama: $('#d-aciklama', dlg).value.trim(), foto: dFoto.get(), acik: $('#d-acik', dlg).checked };
    if (await yap(() => depo.kaydet('ders', kayit), yeni ? `${ad} eklendi` : `${ad} kaydedildi`)) {
      if (yeni) V.dersler.push(kayit); else V.dersler[V.dersler.findIndex((x) => x.id === id)] = kayit;
      dlg.close();
      ciz();
    }
  });
  const sil = $('#d-sil', dlg);
  sil?.addEventListener('click', async () => {
    if (!sil.dataset.emin) { sil.dataset.emin = '1'; sil.textContent = 'Emin misiniz? Tekrar basın'; sil.classList.add('tehlike'); return; }
    if (await yap(() => depo.sil('ders', id), `${d.ad} silindi`)) {
      V.dersler = V.dersler.filter((x) => x.id !== id);
      dlg.close();
      ciz();
    }
  });
  if (yeni) setTimeout(() => $('#d-ad', dlg).focus(), 50);
}

// ---------- Kurs bilgileri ----------
function csvIndir() {
  // Formdan gelen yazı Excel'de formül gibi çalışmasın (=, +, -, @ ile başlayanlar).
  const h = (s) => { let t = String(s ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
  const satirlar = [['Tarih', 'Ad soyad', 'Telefon', 'Ders', 'Kimin için', 'Öğrenci', 'Yaş', 'Not', 'Durum', 'Panel notu']];
  for (const b of [...V.basvurular].sort((a, c) => a.tarih.localeCompare(c.tarih))) {
    const d = new Date(b.tarih);
    satirlar.push([`${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`, b.ad, telGoster(b.tel), dersAdi(b), b.kimIcin === 'cocugum' ? 'Çocuğu' : 'Kendisi', b.ogrenciAd, b.yas, b.not, DURUMLAR[b.durum] || b.durum, b.panelNot]);
  }
  const blob = new Blob(['\ufeff' + satirlar.map((s) => s.map(h).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'on-kayitlar.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function ayarGorunum() {
  const A = V.ayarlar;
  const k = A.kurs || {};
  const s = A.sorumlu || {};
  const alan = (id, etiket, deger, ek = '') => `<div class="alan"><label for="a-${id}">${etiket}</label><input id="a-${id}" value="${esc(deger || '')}" ${ek}></div>`;
  const sayfaAdres = new URL('./', location.href).href;
  $('#ana').innerHTML = `
    <form class="kart ayar-form" id="kurs-form" novalidate>
      <h3>Tanıtım sayfasında görünenler</h3>
      ${alan('ad', 'Kurs adı', k.ad, 'maxlength="80"')}
      ${alan('baslik', 'Sayfanın büyük başlığı (boş kalırsa kurs adı yazar)', k.baslik, 'maxlength="60" placeholder="ör. Çalmayı burada öğrenin"')}
      ${alan('altBaslik', 'Kısa tanıtım', k.altBaslik, 'maxlength="120"')}
      <div class="alan"><label>Kapak fotoğrafı (sayfanın en üstünde)</label><div id="a-kapak"></div></div>
      <div class="alan"><label for="a-tanitim">Tanıtım yazısı (isteğe bağlı)</label><textarea id="a-tanitim" rows="3" maxlength="500">${esc(k.tanitim || '')}</textarea></div>
      ${alan('saat', 'Çalışma saatleri', k.saat, 'maxlength="100"')}
      ${alan('adres', 'Adres', k.adres, 'maxlength="150"')}
      <div class="iki">${alan('telefon', 'Telefon', k.telefon, 'type="tel" maxlength="20"')}${alan('whatsapp', 'WhatsApp numarası', k.whatsapp, 'type="tel" maxlength="20"')}</div>
      ${alan('instagram', 'Instagram (isteğe bağlı)', k.instagram, 'maxlength="40" placeholder="kullanıcı adı"')}
      <h3>Aydınlatma metninde yazacak bilgiler</h3>
      <p class="kucuk">Ön kayıt formu kişisel bilgi topladığı için sayfada aydınlatma metni var. Veri sorumlusu kursun resmî unvanıdır (vergi levhasındaki ad).</p>
      ${alan('unvan', 'Resmî unvan', s.unvan, 'maxlength="120"')}
      ${alan('sAdres', 'Resmî adres', s.adres, 'maxlength="150"')}
      ${alan('eposta', 'Başvurular için e-posta', s.eposta, 'type="email" maxlength="80"')}
      <h3>WhatsApp mesajı</h3>
      <div class="alan"><label for="a-sablon">Ön kayıt bırakana atılacak mesaj</label><textarea id="a-sablon" rows="3" maxlength="500">${esc(A.sablon || VARSAYILAN_SABLON)}</textarea></div>
      <p class="sablon-ipucu"><code>{ad}</code> başvuranın adı, <code>{ders}</code> ders, <code>{kurs}</code> kurs adı, <code>{ogrenci}</code> çocuğun adı olarak yazılır.</p>
      <button type="submit" class="btn ana">Kaydet</button>
    </form>
    <section class="kart">
      <h3>Sayfa adresi</h3>
      <p class="kucuk">Instagram profilinize ve WhatsApp durumunuza bu adresi koyun.</p>
      <input type="text" readonly value="${esc(sayfaAdres)}" class="adres-kutu" id="sayfa-adres">
      <div class="dugmeler iki-d"><button type="button" class="btn" id="adres-kopyala">Kopyala</button><a class="btn" href="index.html">Sayfayı aç</a></div>
    </section>
    <section class="kart">
      <h3>Görünüm</h3>
      <div class="durum-sec gorunum">${[['oto', 'Otomatik'], ['acik', 'Açık'], ['koyu', 'Koyu']].map(([v, ad]) => `<button type="button" data-tema-sec="${v}" class="${TEMA.secim === v ? 'secili' : ''}" aria-pressed="${TEMA.secim === v}">${ad}</button>`).join('')}</div>
      <p class="kucuk">Otomatik, telefonun kendi ayarına uyar. Seçim yalnız bu cihazda geçerlidir.</p>
    </section>
    <section class="kart">
      <h3>Liste</h3>
      <p class="kucuk">Bütün ön kayıtları Excel'de açılan bir dosya olarak indirin.</p>
      <button type="button" class="btn" id="csv">Excel dosyası indir</button>
    </section>
    ${depo.demo ? `
    <section class="kart">
      <h3>Demo</h3>
      <p class="kucuk">Bu bir deneme sürümü. Yaptığınız değişiklikler sadece bu telefonda kalır.</p>
      <button type="button" class="btn tehlike-cizgi" id="sifirla">Örnek verilere geri dön</button>
    </section>` : `
    <form class="kart ayar-form" id="sifre-form" novalidate>
      <h3>Şifre</h3>
      <div class="alan"><label for="s-eski">Şu anki şifre</label><input id="s-eski" type="password" autocomplete="current-password"></div>
      <div class="alan"><label for="s-yeni">Yeni şifre (en az 6 karakter)</label><input id="s-yeni" type="password" autocomplete="new-password"></div>
      <button type="submit" class="btn">Şifreyi değiştir</button>
    </form>
    <section class="kart"><button type="button" class="btn tehlike-cizgi" id="cikis">Bu cihazda çıkış yap</button></section>`}`;

  const kapak = fotoAlani($('#a-kapak'), k.kapak, 'Kapak fotoğrafı ekle (isteğe bağlı)', 1600);
  $('#kurs-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (id) => $('#a-' + id).value.trim();
    if (!v('ad')) { bildir('Kurs adını yazın.', true); return; }
    const yeni = {
      ...A,
      kurs: { ad: v('ad'), kapak: kapak.get(), baslik: v('baslik'), altBaslik: v('altBaslik'), tanitim: v('tanitim'), saat: v('saat'), adres: v('adres'), telefon: v('telefon'), whatsapp: v('whatsapp'), instagram: v('instagram').replace(/^@/, '') },
      sorumlu: { unvan: v('unvan'), adres: v('sAdres'), eposta: v('eposta') },
      sablon: v('sablon') || VARSAYILAN_SABLON
    };
    if (await yap(() => depo.kaydet('ayarlar', yeni), 'Bilgiler kaydedildi')) { V.ayarlar = yeni; $('#ust h1').textContent = yeni.kurs.ad; }
  });
  $('#adres-kopyala').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(sayfaAdres); bildir('Adres kopyalandı'); }
    catch { $('#sayfa-adres').select(); bildir('Adresi seçtim, kopyalayabilirsiniz'); }
  });
  $$('[data-tema-sec]').forEach((b) => b.addEventListener('click', () => {
    TEMA.sec(b.dataset.temaSec);
    $$('[data-tema-sec]').forEach((x) => { x.classList.toggle('secili', x === b); x.setAttribute('aria-pressed', String(x === b)); });
  }));
  $('#csv').addEventListener('click', csvIndir);
  const sf = $('#sifirla');
  sf?.addEventListener('click', async () => {
    if (!sf.dataset.emin) { sf.dataset.emin = '1'; sf.textContent = 'Emin misiniz? Tekrar basın'; sf.classList.add('tehlike'); return; }
    await depo.sifirla();
    V = await depo.yukle();
    gorunum = 'basvuru';
    filtre = 'yeni';
    ciz();
    bildir('Örnek veriler geri yüklendi');
  });
  $('#sifre-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const yeni = $('#s-yeni').value;
    if (yeni.length < 6) { bildir('Yeni şifre en az 6 karakter olmalı.', true); return; }
    if (await yap(() => depo.sifreDegistir($('#s-eski').value, yeni), 'Şifre değişti')) e.target.reset();
  });
  $('#cikis')?.addEventListener('click', async () => { await depo.cikis().catch(() => {}); location.reload(); });
}

// ---------- Giriş ----------
function girisEkrani(kurulu, hata = '') {
  $('#alt').hidden = true;
  $('#ust').innerHTML = '<div class="ust-satir"><div><div class="isletme">Ön kayıt paneli</div><h1>Giriş</h1></div></div>';
  $('#ana').innerHTML = `
    <div class="giris">
      <img src="icon.svg" alt="" width="64" height="64">
      <h1>${kurulu ? 'Panele giriş' : 'Panel şifresini belirleyin'}</h1>
      <p>${kurulu ? 'Şifrenizi yazın.' : 'Ön kayıtları bu şifreyle göreceksiniz. En az 6 karakter.'}</p>
      <form class="form" id="giris-form" novalidate>
        <div class="alan"><label for="g-sifre">Şifre</label><input id="g-sifre" type="password" autocomplete="${kurulu ? 'current-password' : 'new-password'}"></div>
        ${kurulu ? '' : '<div class="alan"><label for="g-tekrar">Şifre tekrar</label><input id="g-tekrar" type="password" autocomplete="new-password"></div>'}
        ${hata ? `<div class="uyari-kutu hata">${esc(hata)}</div>` : ''}
        <button type="submit" class="btn ana">${kurulu ? 'Giriş yap' : 'Şifreyi kaydet'}</button>
      </form>
    </div>`;
  $('#giris-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const s = $('#g-sifre').value;
    try {
      if (kurulu) await depo.giris(s);
      else {
        if (s.length < 6) throw new Error('Şifre en az 6 karakter olmalı');
        if (s !== $('#g-tekrar').value) throw new Error('İki şifre aynı değil');
        await depo.kurulum(s);
      }
      await basla();
    } catch (err) { girisEkrani(kurulu, err.message); }
  });
  setTimeout(() => $('#g-sifre')?.focus(), 50);
}

// ---------- Başlat ----------
async function basla() {
  try {
    V = await depo.yukle();
  } catch (e) {
    if (e.giris) { try { const d = await depo.durum(); girisEkrani(d.kurulu); } catch (e2) { $('#ana').innerHTML = `<p class="yukleniyor">${esc(e2.message)}</p>`; } return; }
    $('#ana').innerHTML = `<p class="yukleniyor">${esc(e.message)}</p>`;
    return;
  }
  V.ayarlar = { ...bosAyarlar(), ...(V.ayarlar || {}) };
  V.dersler = (V.dersler || []).sort((a, b) => (a.sira ?? 0) - (b.sira ?? 0));
  V.basvurular ||= [];
  ciz();
}

// Canlıda yeni ön kayıtları kendiliğinden getir (açık bir sayfa yokken).
async function yokla() {
  if (depo.demo || document.hidden || $('#sayfa').open || !V) return;
  try {
    if (await depo.degistiMi()) {
      const onceYeni = V.basvurular.filter((b) => b.durum === 'yeni').length;
      V = await depo.yukle();
      V.ayarlar = { ...bosAyarlar(), ...(V.ayarlar || {}) };
      V.dersler.sort((a, b) => (a.sira ?? 0) - (b.sira ?? 0));
      const odak = document.activeElement?.id;
      if (odak !== 'ara' && !(gorunum === 'ayar')) ciz();
      const sonraYeni = V.basvurular.filter((b) => b.durum === 'yeni').length;
      if (sonraYeni > onceYeni) bildir(`${sonraYeni - onceYeni} yeni ön kayıt geldi`);
    }
  } catch { /* bağlantı yoksa sonra tekrar dener */ }
}

$$('#alt button').forEach((b) => b.addEventListener('click', () => { gorunum = b.dataset.git; ciz(); window.scrollTo(0, 0); }));
$('#sayfa').addEventListener('click', (e) => { if (e.target.id === 'sayfa') e.target.close(); });
document.addEventListener('visibilitychange', yokla);
setInterval(yokla, 20000);

depo = DEMO ? new YerelDepo() : new ApiDepo(window.KURS_API);
if (DEMO) { $('#demo-bant').hidden = false; document.body.classList.add('demo'); }
basla();
