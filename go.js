/* go.js — информационка сама узнаёт актуальный адрес казино и подставляет его на кнопки.
   Надёжно: сначала пробуем сохранённый список адресов, затем зашитые запасные.
   Если не достучались ни до одного — кнопки остаются на зашитый зеркальщик (href в HTML),
   который сам перенаправит на живое зеркало. То есть «умереть» ссылкам некуда. */
(function () {
  var sc = document.currentScript || (function () { var s = document.getElementsByTagName('script'); return s[s.length - 1]; })();
  var SRC = (sc && sc.getAttribute('data-src')) || location.hostname.replace(/^www\./, '');
  // Зашитые запасные адреса на самый первый заход (дальше список обновляется сам из ответа платформы).
  var SEED = ['bounty-casino.club', 'bntygo.com'];

  function clean(a) {
    var seen = {}, out = [];
    (a || []).forEach(function (h) {
      h = String(h || '').toLowerCase().replace(/^https?:\/\//, '').replace(/[\/?#].*$/, '').replace(/\.$/, '');
      if (h && !seen[h]) { seen[h] = 1; out.push(h); }
    });
    return out;
  }

  var hosts;
  try { hosts = JSON.parse(localStorage.getItem('bnty_hosts') || '[]'); } catch (e) { hosts = []; }
  hosts = clean((hosts || []).concat(SEED));

  function setLinks(url) {
    var sel = document.querySelectorAll('a[href*="bntygo.com"], a[data-casino]');
    for (var i = 0; i < sel.length; i++) sel[i].href = url;
  }

  function apply(active) {
    if (!active) return;
    setLinks('https://' + active + '/?utm_source=' + encodeURIComponent(SRC));
  }

  function tryHost(h) {
    return fetch('https://' + h + '/api/active', { cache: 'no-store', redirect: 'follow', credentials: 'omit' })
      .then(function (r) { return r && r.ok ? r.json() : null; });
  }

  function resolve(i) {
    if (i >= hosts.length) return;
    tryHost(hosts[i]).then(function (d) {
      if (d && d.active) {
        apply(d.active);
        if (d.hosts && d.hosts.length) {
          try { localStorage.setItem('bnty_hosts', JSON.stringify(clean(d.hosts.concat(SEED)))); } catch (e) {}
        }
      } else { resolve(i + 1); }
    }).catch(function () { resolve(i + 1); });
  }

  try { resolve(0); } catch (e) {}
})();
