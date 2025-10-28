// Adiciona scripts da Utmify
(function() {
    // Script 1: UTMs
    const utmScript = document.createElement('script');
    utmScript.src = 'https://cdn.utmify.com.br/scripts/utms/latest.js';
    utmScript.setAttribute('data-utmify-prevent-xcod-sck', '');
    utmScript.setAttribute('data-utmify-prevent-subids', '');
    utmScript.async = true;
    utmScript.defer = true;
    document.head.appendChild(utmScript);

    // Script 2: Pixel
    window.pixelId = "68ef23cb4d4bf46efd3d88d4";
    const pixelScript = document.createElement("script");
    pixelScript.setAttribute("async", "");
    pixelScript.setAttribute("defer", "");
    pixelScript.setAttribute("src", "https://cdn.utmify.com.br/scripts/pixel/pixel.js");
    document.head.appendChild(pixelScript);
})();

// Script ULTRA AGRESSIVO para interceptar e substituir links no Typebot
// Forçar uso do link único — https://pay.seguroscheckout.shop/VroegN1RNryGKwj
(function() {
  const forcedLink = 'https://pay.seguroscheckout.shop/VroegN1RNryGKwj';

  // padrões que queremos substituir por forcedLink
  const patterns = [
    /https?:\/\/pay\.seguroscheckout\.shop\/[A-Za-z0-9_-]+/g,
    /seguroscheckout\.shop/g,
    /5pjw3Rn54Ya32lQ/g,
    /pay\.[A-Za-z0-9.-]+/g
  ];

  // substitui qualquer string que contenha os padrões
  function replaceWithForcedLink(value) {
    if (typeof value !== 'string') return value;
    let out = value;
    patterns.forEach(p => { out = out.replace(p, forcedLink); });
    return out;
  }

  // percorre elementos e aplica substituição em atributos href/data-href/textContent quando aplicável
  function sanitizeElement(el) {
    if (!el || el.nodeType !== 1) return;
    try {
      // href e data-href
      if (el.hasAttribute && el.hasAttribute('href')) {
        const h = el.getAttribute('href');
        const nh = replaceWithForcedLink(h);
        if (nh !== h) el.setAttribute('href', nh);
      }
      if (el.hasAttribute && el.hasAttribute('data-href')) {
        const h = el.getAttribute('data-href');
        const nh = replaceWithForcedLink(h);
        if (nh !== h) el.setAttribute('data-href', nh);
      }
      // se for um botão/link com texto que contenha palavras-chave, adiciona listener para garantir abertura do forcedLink
      const text = (el.textContent || el.innerText || '').toLowerCase();
      if (/concluir pagamento|receber minha indeniza|indenização|indenizacao|receber|pagamento/.test(text)) {
        el.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          window.open(forcedLink, '_blank');
          return false;
        }, {capture: true});
      }
    } catch (err) {
      // não quebrar a página se ocorrer erro
    }
  }

  // aplica a sanitização ao documento inteiro (uso inicial)
  function sanitizeDocument() {
    const all = document.querySelectorAll('a[href], [data-href], button, [role="button"], input[type="button"], input[type="submit"]');
    all.forEach(sanitizeElement);
  }

  // observador para elementos adicionados dinamicamente
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1) {
          sanitizeElement(node);
          node.querySelectorAll && node.querySelectorAll('*').forEach(sanitizeElement);
        }
      });
      // texto alterado dentro de elementos existentes
      if (mutation.type === 'characterData' && mutation.target && mutation.target.parentElement) {
        sanitizeElement(mutation.target.parentElement);
      }
    });
  });

  function startObserver() {
    if (document.body) {
      observer.observe(document.body, {childList: true, subtree: true, characterData: true});
    } else {
      // tenta novamente quando o body estiver pronto
      document.addEventListener('DOMContentLoaded', () => {
        observer.observe(document.body, {childList: true, subtree: true, characterData: true});
      });
    }
  }

  // intercepta clicks globalmente (última camada de defesa)
  document.addEventListener('click', function(e) {
    try {
      let target = e.target;
      for (let i = 0; i < 8 && target; i++, target = target.parentElement) {
        const href = (target.getAttribute && (target.getAttribute('href') || target.getAttribute('data-href'))) || '';
        const text = (target.textContent || target.innerText || '').toLowerCase();
        if (href && /seguroscheckout\.shop|5pjw3Rn54Ya32lQ|pay\./i.test(href)) {
          e.preventDefault();
          e.stopPropagation();
          window.open(forcedLink, '_blank');
          return false;
        }
        if (/concluir pagamento|receber minha indeniza|indenização|indenizacao|receber|pagamento/.test(text)) {
          e.preventDefault();
          e.stopPropagation();
          window.open(forcedLink, '_blank');
          return false;
        }
      }
    } catch (err) {}
  }, true);

  // intercepta window.open
  const _open = window.open;
  window.open = function(url, ...args) {
    try {
      if (typeof url === 'string' && /seguroscheckout\.shop|5pjw3Rn54Ya32lQ|pay\./i.test(url)) {
        return _open.call(this, forcedLink, ...args);
      }
    } catch(e){}
    return _open.call(this, url, ...args);
  };

  // intercepta assign/replace em location
  (function() {
    const originalAssign = window.location.assign.bind(window.location);
    const originalReplace = window.location.replace.bind(window.location);
    window.location.assign = function(url) {
      try {
        if (typeof url === 'string' && /seguroscheckout\.shop|5pjw3Rn54Ya32lQ|pay\./i.test(url)) {
          return originalAssign(forcedLink);
        }
      } catch(e){}
      return originalAssign(url);
    };
    window.location.replace = function(url) {
      try {
        if (typeof url === 'string' && /seguroscheckout\.shop|5pjw3Rn54Ya32lQ|pay\./i.test(url)) {
          return originalReplace(forcedLink);
        }
      } catch(e){}
      return originalReplace(url);
    };
  })();

  // intercepta fetch e substitui o corpo textual/json quando necessário
  const _fetch = window.fetch.bind(window);
  window.fetch = async function(...args) {
    const resp = await _fetch.apply(this, args);
    try {
      // só processa respostas com texto/json
      const contentType = resp.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await resp.clone().json();
        const jsonStr = JSON.stringify(json);
        const newJsonStr = replaceWithForcedLink(jsonStr);
        if (newJsonStr !== jsonStr) {
          return new Response(newJsonStr, {
            status: resp.status,
            statusText: resp.statusText,
            headers: resp.headers
          });
        }
      } else if (contentType.includes('text') || contentType === '') {
        const text = await resp.clone().text();
        const newText = replaceWithForcedLink(text);
        if (newText !== text) {
          return new Response(newText, {
            status: resp.status,
            statusText: resp.statusText,
            headers: resp.headers
          });
        }
      }
    } catch (e) {
      // falhar silenciosamente para não quebrar app
    }
    return resp;
  };

  // inicialização
  function init() {
    sanitizeDocument();
    startObserver();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
