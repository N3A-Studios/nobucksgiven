// LANG-005: an English page offers the visitor's own language in one line, written in that language. Never a redirect.
// Closing the line is remembered on this device, and that is all this keeps (PRIV-012). Only English pages load this file.
(() => {
  const KEY = 'lang-offer', offers = JSON.parse(document.getElementById('lang-offer').textContent);
  try { if (localStorage.getItem(KEY) === 'closed') return; } catch { return; }
  // a browser's language (de-AT, es-MX, zh-Hant-HK) to one of ours (de, es-419, zh-tw)
  const ours = tag => {
    const [base, region = ''] = tag.toLowerCase().split('-');
    if (base === 'es') return region === 'es' ? 'es' : 'es-419';
    if (base === 'pt') return region === 'pt' ? 'pt-pt' : 'pt-br';
    if (base === 'zh') return /^(tw|hk|mo|hant)$/.test(region) || /-hant\b/i.test(tag) ? 'zh-tw' : 'zh-cn';
    return base === 'no' || base === 'nn' ? 'nb' : base;
  };
  const code = (navigator.languages ?? [navigator.language]).map(ours).find(c => c === 'en' || offers[c]);
  if (!code || code === 'en') return;   // English comes first for this visitor: nothing to offer
  const [lang, href, text, close] = offers[code];
  const line = Object.assign(document.createElement('p'), { className: 'lang-offer', lang });
  const no = Object.assign(document.createElement('button'), { type: 'button', textContent: close });
  no.addEventListener('click', () => { line.remove(); try { localStorage.setItem(KEY, 'closed'); } catch { /* private mode: it asks again next time */ } });
  line.append(Object.assign(document.createElement('a'), { href, hreflang: lang, textContent: text }), ' ', no);
  document.body.prepend(line);
})();
