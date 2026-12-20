import { DEMO, siteOku, basvuruGonder, esc, telGecerli, telRakam, telWa } from './ortak.js';

const $ = (s, r = document) => r.querySelector(s);
let A; // ayarlar
let D; // açık dersler

function ciz() {
  const k = A.kurs || {};
  document.title = (k.ad ? k.ad + ' · ' : '') + 'Ön Kayıt';
  $('#bas').innerHTML = `
    <div class="bas-ic">
      <h1>${esc(k.ad || 'Ön Kayıt')}</h1>
      ${k.altBaslik ? `<p class="alt-baslik">${esc(k.altBaslik)}</p>` : ''}
      ${D.length ? '<a class="btn sari" href="#on-kayit">Ön kayıt bırak</a>' : ''}
    </div>`;

  $('#ana').innerHTML = `
    ${k.tanitim ? `<p class="tanitim">${esc(k.tanitim)}</p>` : ''}
    <h2>Dersler</h2>
    <div class="dersler">
      ${D.length ? D.map((d) => `
        <article class="ders">
          <h3>${esc(d.ad)}</h3>
          <dl>
            ${d.gunSaat ? `<div><dt>Gün ve saat</dt><dd>${esc(d.gunSaat)}</dd></div>` : ''}
            ${d.yas ? `<div><dt>Kimler için</dt><dd>${esc(d.yas)}</dd></div>` : ''}
            ${d.ucret ? `<div><dt>Ücret</dt><dd>${esc(d.ucret)}</dd></div>` : ''}
          </dl>
          ${d.aciklama ? `<p>${esc(d.aciklama)}</p>` : ''}
          <button type="button" class="btn cizgi" data-ders="${esc(d.id)}">Bu derse ön kayıt</button>
        </article>`).join('') : '<p class="bos">Şu an ön kayda açık ders yok. Bilgi için bizi arayabilirsiniz.</p>'}
    </div>
    ${D.length ? `
    <section id="on-kayit" class="kart">
      <h2>Ön kayıt</h2>
      <p class="kucuk">Formu doldurun, sizi arayıp seviye ve saat için konuşalım.</p>
      <form id="form" novalidate>
        <div class="alan"><label for="f-ders">Ders</label>
          <select id="f-ders" required><option value="">Seçin</option>${D.map((d) => `<option value="${esc(d.id)}">${esc(d.ad)}${d.yas ? ' (' + esc(d.yas) + ')' : ''}</option>`).join('')}</select>
        </div>
        <fieldset class="alan"><legend>Kimin için?</legend>
          <div class="secim">
            <label><input type="radio" name="kim" value="kendim" checked><span>Kendim için</span></label>
            <label><input type="radio" name="kim" value="cocugum"><span>Çocuğum için</span></label>
          </div>
        </fieldset>
        <div class="cocuk-alan iki" hidden>
          <div class="alan"><label for="f-ogrenci">Çocuğun adı</label><input id="f-ogrenci" maxlength="60" autocomplete="off"></div>
          <div class="alan"><label for="f-yas">Yaşı</label><input id="f-yas" inputmode="numeric" maxlength="3" autocomplete="off"></div>
        </div>
        <div class="alan"><label for="f-ad" id="ad-etiket">Adınız soyadınız</label><input id="f-ad" maxlength="60" autocomplete="name" required></div>
        <div class="alan"><label for="f-tel">Telefon</label><input id="f-tel" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="05xx xxx xx xx" required></div>
        <div class="alan"><label for="f-not">Eklemek istediğiniz (isteğe bağlı)</label><textarea id="f-not" rows="2" maxlength="300" placeholder="ör. Hafta sonu daha uygun, daha önce 1 yıl çaldı"></textarea></div>
        <div class="gizli-alan" aria-hidden="true"><label>Web sitesi <input id="f-web" tabindex="-1" autocomplete="off"></label></div>
        <div id="hata" class="hata" role="alert" hidden></div>
        <button type="submit" class="btn ana">Ön kaydı gönder</button>
        <p class="kucuk aydinlatma-not">Bilgileriniz yalnızca ön kaydınızla ilgili sizinle iletişim kurmak için kullanılır. <button type="button" class="baglanti" id="aydinlatma-ac">Aydınlatma metni</button></p>
      </form>
    </section>` : ''}`;

  const tel = k.telefon ? telRakam(k.telefon) : '';
  $('#son').innerHTML = `
    ${k.adres ? `<p>${esc(k.adres)}</p>` : ''}
    ${k.saat ? `<p>${esc(k.saat)}</p>` : ''}
    <p class="baglar">
      ${tel ? `<a href="tel:0${esc(tel)}">Ara</a>` : ''}
      ${k.whatsapp ? `<a href="https://wa.me/${esc(telWa(k.whatsapp))}" rel="noopener">WhatsApp</a>` : ''}
      ${k.instagram ? `<a href="https://instagram.com/${esc(String(k.instagram).replace(/^@/, ''))}" rel="noopener">Instagram</a>` : ''}
    </p>`;

  olaylar();
}

function aydinlatmaAc() {
  const s = A.sorumlu || {};
  const k = A.kurs || {};
  const unvan = s.unvan || k.ad || 'Kurs';
  const iletisim = [s.eposta, k.telefon].filter(Boolean).join(' ya da ');
  const dlg = $('#aydinlatma');
  $('.dlg-ic', dlg).innerHTML = `
    <div class="dlg-bas"><h2>Kişisel verilerin işlenmesi hakkında aydınlatma metni</h2><button type="button" class="kapat" aria-label="Kapat">×</button></div>
    <p><b>Veri sorumlusu:</b> ${esc(unvan)}${s.adres ? ', ' + esc(s.adres) : ''}.</p>
    <p><b>Hangi bilgiler:</b> Ön kayıt formunda yazdığınız ad soyad, telefon, seçtiğiniz ders, varsa çocuğunuzun adı ve yaşı ile eklediğiniz not.</p>
    <p><b>Ne için:</b> Ön kaydınızla ilgili sizi aramak ya da size mesaj yazmak, ders ve saat planlamak.</p>
    <p><b>Hukuki sebep ve toplama yöntemi:</b> Bilgiler bu sayfadaki form ile elektronik ortamda toplanır; 6698 sayılı Kanun'un 5. maddesinin 2. fıkrasının (c) bendi (bir sözleşmenin kurulmasıyla doğrudan ilgili olması) kapsamında işlenir.</p>
    <p><b>Aktarım:</b> Bilgileriniz pazarlama amacıyla kimseyle paylaşılmaz. Sitenin barındırıldığı hizmet sağlayıcının sunucularında saklanır.</p>
    <p><b>Haklarınız:</b> Kanun'un 11. maddesindeki haklarınızı (bilgilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini ya da silinmesini isteme ve diğerleri) kullanmak için ${iletisim ? esc(iletisim) + ' üzerinden' : 'kursa'} başvurabilirsiniz.</p>`;
  $('.kapat', dlg).addEventListener('click', () => dlg.close());
  dlg.showModal();
}

function olaylar() {
  document.querySelectorAll('[data-ders]').forEach((b) => b.addEventListener('click', () => {
    $('#f-ders').value = b.dataset.ders;
    $('#on-kayit').scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => $('#f-ad').focus({ preventScroll: true }), 450);
  }));
  const form = $('#form');
  if (!form) return;
  $('#aydinlatma-ac').addEventListener('click', aydinlatmaAc);
  form.querySelectorAll('[name=kim]').forEach((r) => r.addEventListener('change', () => {
    const cocuk = form.kim.value === 'cocugum';
    $('.cocuk-alan').hidden = !cocuk;
    $('#ad-etiket').textContent = cocuk ? 'Veli adı soyadı' : 'Adınız soyadınız';
  }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const hata = $('#hata');
    const cocuk = form.kim.value === 'cocugum';
    const b = {
      dersId: $('#f-ders').value,
      kimIcin: cocuk ? 'cocugum' : 'kendim',
      ogrenciAd: cocuk ? $('#f-ogrenci').value.trim() : '',
      yas: cocuk ? $('#f-yas').value.trim() : '',
      ad: $('#f-ad').value.trim(),
      tel: $('#f-tel').value.trim(),
      not: $('#f-not').value.trim(),
      web: $('#f-web').value
    };
    const eksik = [];
    if (!b.dersId) eksik.push('ders seçin');
    if (cocuk && !b.ogrenciAd) eksik.push('çocuğun adını yazın');
    if (b.ad.length < 3) eksik.push(cocuk ? 'veli adını yazın' : 'adınızı yazın');
    if (!telGecerli(b.tel)) eksik.push('telefonu 05xx xxx xx xx şeklinde yazın');
    if (eksik.length) {
      hata.textContent = 'Lütfen ' + eksik.join(', ') + '.';
      hata.hidden = false;
      return;
    }
    hata.hidden = true;
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    btn.textContent = 'Gönderiliyor…';
    try {
      await basvuruGonder(b);
      basarili(b);
    } catch (err) {
      hata.textContent = err.message;
      hata.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Ön kaydı gönder';
    }
  });
}

function basarili(b) {
  const k = A.kurs || {};
  const ders = D.find((d) => d.id === b.dersId);
  const mesaj = `Merhaba, ${b.ad} adıyla ${ders ? ders.ad : ''} için ön kayıt bıraktım.`;
  $('#on-kayit').innerHTML = `
    <div class="tamam">
      <div class="tik" aria-hidden="true">✓</div>
      <h2>Ön kaydınız alındı</h2>
      <p>${esc(ders ? ders.ad : 'Ders')} için ön kaydınızı aldık. Sizi arayacağız.</p>
      <p class="kucuk">Bıraktığınız numara: ${esc(b.tel)}</p>
      ${k.whatsapp ? `<a class="btn wa" href="https://wa.me/${esc(telWa(k.whatsapp))}?text=${encodeURIComponent(mesaj)}" rel="noopener">WhatsApp'tan da haber verin</a>` : ''}
      ${DEMO ? '<a class="btn cizgi" href="panel.html">Demoda: panelde görün</a>' : ''}
    </div>`;
  $('#on-kayit').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

(async function basla() {
  if (DEMO) { $('#demo-bant').hidden = false; }
  try {
    const s = await siteOku();
    A = s.ayarlar || {};
    D = s.dersler || [];
    ciz();
  } catch {
    $('#ana').innerHTML = '<p class="yukleniyor">Sayfa şu an açılamadı. Biraz sonra tekrar deneyin.</p>';
  }
})();
