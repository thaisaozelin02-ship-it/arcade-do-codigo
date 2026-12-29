/* Service worker do Arcade do CÃ³digo: deixa o app abrir offline e se atualizar sozinho.
   Arquivos do prÃ³prio Arcade: busca na rede primeiro (pega fases novas) e guarda uma cÃ³pia.
   Bibliotecas de CDN com versÃ£o fixa (Pyodide, alasql, fontes): usa a cÃ³pia guardada primeiro. */
const VERSAO = 'arcade-v29';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'js/seguranca.js', 'js/central-defesa.js', 'js/ataques-web.js', 'js/qa.js', 'js/caso-policial.js', 'js/regex.js', 'js/pentest.js', 'js/arena.js', 'js/py-curso-1.js', 'js/py-curso-2.js', 'js/py-curso-3.js', 'js/py-curso-4.js', 'js/py-curso-5.js', 'js/py-curso-6.js', 'js/py-inter-1.js', 'js/py-inter-2.js', 'js/sql-curso-1.js', 'js/sql-curso-2.js', 'js/sql-curso-3.js', 'js/sql-curso-4.js', 'js/sql-curso-5.js', 'js/html-curso-1.js', 'js/html-curso-2.js', 'js/html-curso-3.js', 'js/html-curso-4.js', 'img/logo.svg', 'img/foto.svg', 'img/icone.svg', 'img/foto-2x.svg', 'js/sql-inter-1.js', 'js/sql-inter-2.js', 'js/sql-treino-1.js', 'js/sql-treino-2.js', 'js/sql-treino-3.js', 'js/sql-treino-4.js', 'js/sql-treino-5.js', 'js/sql-ajuste.js', 'js/sql-colunas.js', 'js/professor.js', 'js/oficina.js', 'js/oficina-py.js', 'js/git-avancado.js', 'js/apis.js', 'js/robo-py.js', 'js/pintor.js', 'js/nuvem.js',
  'icones/icone-192.png', 'icones/icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const guarda = r => { if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(VERSAO).then(ca => ca.put(req, c)); } return r; };
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(guarda).catch(() => caches.match(req, { ignoreSearch: true })));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(guarda)));
  }
});
