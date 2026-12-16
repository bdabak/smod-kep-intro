(function () {
  'use strict';

  var PAGES = window.SMOD_PAGES || [];
  var STORE = 'smod-cms-url:';
  // Tarayıcı, biçimli kopyada site içi adresleri önizlemenin adresine çevirir; bu yüzden tam adres yazılır.
  var ORIGIN = 'https://smod.com.tr';
  var SITE = {
    tr: { home: 'Ana sayfa', list: 'Çözümlerimiz', ctaTitle: 'Danışmanlık Talep Et', ctaText: 'Bu çözüm için uzmanlarımızla görüşün.', cta: 'Teklif Al', related: 'İlgili çözümler', more: 'Devamını Oku' },
    en: { home: 'Home', list: 'Our Solutions', ctaTitle: 'Request Consulting', ctaText: 'Talk to our experts about this solution.', cta: 'Get a Quote', related: 'Related solutions', more: 'Read More' },
  };

  var state = { lang: 'tr', id: PAGES.length ? PAGES[0].id : '' };
  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function current() {
    return PAGES.find(function (p) { return p.id === state.id && p.lang === state.lang; });
  }
  function fileName(img) { return img.files[0].split('/').pop(); }
  function getUrl(img) { return (localStorage.getItem(STORE + img.base) || '').trim(); }

  // ---- pano ----
  function toast(msg, isErr) {
    var t = $('toast');
    t.textContent = msg;
    t.className = 'toast show' + (isErr ? ' err' : '');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.className = 'toast'; }, 2200);
  }
  function legacyCopy(html, text) {
    var box = document.createElement(html ? 'div' : 'textarea');
    box.style.position = 'fixed';
    box.style.left = '-9999px';
    if (html) { box.contentEditable = 'true'; box.innerHTML = html; } else { box.value = text; }
    document.body.appendChild(box);
    var sel = window.getSelection();
    if (html) {
      var r = document.createRange();
      r.selectNodeContents(box);
      sel.removeAllRanges();
      sel.addRange(r);
    } else {
      box.select();
    }
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    sel.removeAllRanges();
    box.remove();
    return ok;
  }
  function copyText(text, label) {
    var done = function () { toast('Kopyalandı: ' + label); };
    var fail = function () { if (legacyCopy(null, text)) done(); else toast('Kopyalanamadı', true); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fail);
    else fail();
  }
  function copyRich(html, text, label) {
    var done = function () { toast('Kopyalandı: ' + label); };
    var fail = function () { if (legacyCopy(html, text)) done(); else toast('Kopyalanamadı', true); };
    if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
      var item = new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([text], { type: 'text/plain' }),
      });
      navigator.clipboard.write([item]).then(done, fail);
    } else {
      fail();
    }
  }

  // ---- CMS'e gidecek gövde ----
  function cmsBody(page, absolute) {
    var tpl = document.createElement('template');
    tpl.innerHTML = page.html;
    tpl.content.querySelectorAll('img[data-ref]').forEach(function (el) {
      var img = page.images.find(function (i) { return i.kind + ':' + i.id === el.getAttribute('data-ref'); });
      var url = img ? getUrl(img) : '';
      if (url) {
        var n = document.createElement('img');
        n.setAttribute('src', url);
        n.setAttribute('alt', el.getAttribute('alt') || '');
        el.replaceWith(n);
      } else {
        var p = document.createElement('p');
        p.textContent = '[GÖRSEL: ' + (img ? fileName(img) : el.getAttribute('data-ref')) + ']';
        el.replaceWith(p);
      }
    });
    if (absolute) {
      tpl.content.querySelectorAll('a[href^="/"]').forEach(function (a) { a.setAttribute('href', ORIGIN + a.getAttribute('href')); });
      tpl.content.querySelectorAll('img[src^="/"]').forEach(function (i) { i.setAttribute('src', ORIGIN + i.getAttribute('src')); });
    }
    return tpl.innerHTML.trim();
  }
  function plainText(html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var out = [];
    tpl.content.childNodes.forEach(function (n) {
      if (n.nodeType !== 1) return;
      var tag = n.tagName.toLowerCase();
      if (tag === 'ul') {
        n.querySelectorAll('li').forEach(function (li) { out.push('- ' + li.textContent.trim()); });
        out.push('');
      } else if (tag !== 'img') {
        out.push(n.textContent.trim(), '');
      }
    });
    return out.join('\n').trim() + '\n';
  }

  // ---- sitenin görünümü ----
  function renderSite(page) {
    var t = SITE[page.lang];
    var listUrl = page.lang === 'tr' ? '/tr/cozumler/cozumlerimiz' : '/en/solutions/our-solutions';
    var cards = page.related.map(function (r) {
      var s = r.summary.length > 140 ? r.summary.slice(0, 140).trim() + '...' : r.summary;
      return '<a class="card" href="' + esc(r.url) + '"><span class="ico"></span><h3>' + esc(r.title) + '</h3><p>' + esc(s) + '</p><span class="more">' + t.more + ' →</span></a>';
    }).join('');
    $('site').innerHTML =
      '<section class="hero"><div class="blob"></div><div class="wrap">' +
      '<nav class="crumb"><a>' + t.home + '</a><span>/</span><a href="' + listUrl + '">' + t.list + '</a><span>/</span><span class="cur">' + esc(page.title) + '</span></nav>' +
      '<h1>' + esc(page.title) + '</h1><p>' + esc(page.summary) + '</p></div></section>' +
      '<div class="wrap main-grid"><article class="prose-smod">' + page.html + '</article>' +
      '<aside class="side"><div class="cta"><h2>' + t.ctaTitle + '</h2><p>' + t.ctaText + '</p><a class="btn-primary">' + t.cta + '</a></div>' +
      '<div class="tagbox"><h2>SAP</h2><ul>' + page.tags.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div></aside></div>' +
      '<section class="related"><div class="wrap"><h2>' + t.related + '</h2><div class="cards">' + cards + '</div></div></section>';
    $('site').scrollTop = 0;
  }

  // ---- CMS paneli ----
  function field(label, valueHtml, copyValue, extra) {
    var id = 'f' + Math.random().toString(36).slice(2);
    field.values[id] = { text: copyValue, label: label };
    return '<div class="field"><div class="field-head"><span class="field-label">' + label + '</span>' + (extra || '') +
      '<button type="button" class="btn copy" data-copy="' + id + '">Kopyala</button></div><div class="field-value">' + valueHtml + '</div></div>';
  }
  field.values = {};
  function count(text, max) {
    return '<span class="field-count' + (text.length > max ? ' over' : '') + '">' + text.length + ' / ' + max + '</span>';
  }

  function bodyStatus(page) {
    var imgs = page.images;
    var done = imgs.filter(function (i) { return getUrl(i); }).length;
    if (done === imgs.length) return '<b class="ok">Tüm görsellerin CMS adresi girildi.</b> Gövde görsellerle birlikte kopyalanır.';
    return '<b class="wait">Görsel adresleri: ' + done + ' / ' + imgs.length + '.</b> Adresi girilmeyen görseller gövdede [GÖRSEL: dosya-adı] satırı olarak çıkar.';
  }

  function renderCms(page) {
    field.values = {};
    var isNew = /^(yeni kayıt|new record)$/i.test(page.cmsNote.trim());
    var related = page.related.map(function (r) { return r.title; });
    var folder = page.images.length ? 'dist/images/' + page.images[0].folder + '/' : '';
    var imgs = page.images.map(function (img) {
      var url = getUrl(img);
      var links = img.files.map(function (f) {
        var ext = f.split('.').pop().toUpperCase();
        return '<a class="btn" href="' + esc(f) + '" download>' + ext + '</a>';
      }).join('');
      var altBtn = img.alt ? '<button type="button" class="btn" data-alt="' + esc(img.base) + '">Alt metni kopyala</button>' : '';
      return '<div class="img' + (url ? ' done' : '') + '" data-base="' + esc(img.base) + '">' +
        '<img class="thumb' + (img.kind === 'icon' ? ' icon' : '') + '" src="' + esc(img.files[0]) + '" alt="">' +
        '<div><div class="name">' + esc(fileName(img)) + '</div>' +
        (img.alt ? '<div class="alt">' + esc(img.alt) + '</div>' : '<div class="alt">İkon, alt metin gerekmez</div>') +
        '<div class="acts">' + links + altBtn + '</div></div>' +
        '<input type="url" placeholder="CMS adresi: yüklenen dosyanın adresini yapıştırın" value="' + esc(url) + '" data-url="' + esc(img.base) + '">' +
        '</div>';
    }).join('');

    $('cms').innerHTML =
      '<h2>CMS Alanları <span class="pill">' + page.lang.toUpperCase() + '</span></h2>' +
      '<div class="note' + (isNew ? ' new' : '') + '">' + esc(page.cmsNote) + '</div>' +
      field('Başlık', esc(page.title), page.title) +
      field('Bağlantı', esc(page.slug) + '<span class="sub">' + esc(page.url) + '</span>', page.slug) +
      field('Kısa Açıklama', esc(page.summary), page.summary, count(page.summary, 200)) +
      field('SEO Açıklaması', esc(page.seo), page.seo, count(page.seo, 160)) +
      field('Etiketler', '<div class="chips">' + page.tags.map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('') + '</div>', page.tags.join(', ')) +
      field('İlgili Çözümler', related.map(esc).join('<br>'), related.join('\n')) +
      '<h3>Gövde</h3>' +
      '<div class="body-actions"><button type="button" class="btn primary" id="copy-rich">Biçimli kopyala</button><button type="button" class="btn" id="copy-html">HTML kopyala</button></div>' +
      '<div class="body-status" id="body-status">' + bodyStatus(page) + '</div>' +
      '<h3>Görseller (' + page.images.length + ')</h3>' +
      (folder ? '<div class="folder">Klasör: <code>' + esc(folder) + '</code></div>' : '') +
      imgs;
  }

  // ---- gezinme ----
  function render() {
    var page = current();
    if (!page) return;
    document.documentElement.lang = page.lang;
    document.querySelectorAll('#lang button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === state.lang); });
    var sel = $('page');
    sel.innerHTML = PAGES.filter(function (p) { return p.lang === state.lang; }).map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === state.id ? ' selected' : '') + '>' + p.order + '. ' + esc(p.title) + '</option>';
    }).join('');
    renderSite(page);
    renderCms(page);
    history.replaceState(null, '', '#' + state.lang + '/' + state.id);
  }
  function go(lang, id) {
    state.lang = lang;
    state.id = id;
    render();
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (a && a.closest('#site')) {
      e.preventDefault();
      var href = a.getAttribute('href');
      var target = PAGES.find(function (p) { return p.lang === state.lang && p.url === href; });
      if (target) go(target.lang, target.id);
      return;
    }
    var b = e.target.closest('button');
    if (!b) return;
    var page = current();
    if (b.hasAttribute('data-lang')) go(b.getAttribute('data-lang'), state.id);
    else if (b.hasAttribute('data-copy')) {
      var v = field.values[b.getAttribute('data-copy')];
      copyText(v.text, v.label);
    } else if (b.hasAttribute('data-alt')) {
      var img = page.images.find(function (i) { return i.base === b.getAttribute('data-alt'); });
      copyText(img.alt, 'alt metin');
    } else if (b.id === 'copy-rich') {
      var html = cmsBody(page, true);
      copyRich(html, plainText(html), 'biçimli gövde');
    } else if (b.id === 'copy-html') {
      copyText(cmsBody(page), 'gövde HTML');
    }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el.hasAttribute || !el.hasAttribute('data-url')) return;
    var key = STORE + el.getAttribute('data-url');
    var v = el.value.trim();
    if (v) localStorage.setItem(key, v); else localStorage.removeItem(key);
    el.closest('.img').classList.toggle('done', !!v);
    $('body-status').innerHTML = bodyStatus(current());
  });
  $('page').addEventListener('change', function (e) { go(state.lang, e.target.value); });

  var m = /^#(tr|en)\/([a-z0-9-]+)$/.exec(location.hash);
  if (m && PAGES.some(function (p) { return p.lang === m[1] && p.id === m[2]; })) {
    state.lang = m[1];
    state.id = m[2];
  }
  render();
})();
