// acoes-nova.js — botões do cartão de versão nova e do bloco "Versão" em Você.
export const ACOES_NOVA = {
  'nova-aplica': (d, e) => { e.nova.aplica(); return { semRender: true }; },
  'nova-fecha': (d, e) => { e.nova.fecha(); return { semRender: true }; },
  'nova-ver': (d, e) => { e.nova.novidades(); return { semRender: true }; },
  'nova-confere': (d, e) => { e.nova.confere(true); return { semRender: true }; }
};
/* EOF:acoes-nova */
