// morph.js — deixa o DOM existente igual ao HTML novo mexendo só no que mudou.
// Vantagens sobre innerHTML: o foco, a rolagem interna e as animações de quem não mudou ficam intactos,
// e o navegador refaz layout só do que mudou (bem mais leve no iPhone).
// Regras: elementos com id são pareados pelo id; os demais, pela posição. Elemento com data-morph="troca" é sempre trocado inteiro
// (usado no mapa, que tem ouvintes de arrastar presos ao <svg>, e na troca de tela, que começa do zero).

let NOVOS = new WeakSet(); // nós inseridos nesta rodada: já nascem com os valores certos
function ehTroca(n) { return n.nodeType === 1 && n.getAttribute('data-morph') === 'troca'; }

function atributos(a, b) {
  for (let i = a.attributes.length - 1; i >= 0; i--) { const nome = a.attributes[i].name; if (!b.hasAttribute(nome) && !(nome === 'open' && a.nodeName === 'DETAILS')) a.removeAttribute(nome); } // <details> aberto pela pessoa continua aberto
  for (let i = 0; i < b.attributes.length; i++) { const at = b.attributes[i]; if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); }
}

function mesmoTipo(a, b) { return a.nodeType === b.nodeType && a.nodeName === b.nodeName; }

function nodo(a, b) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  if (a.isEqualNode(b)) return;
  atributos(a, b);
  if (a.nodeName === 'TEXTAREA') { if (a.textContent !== b.textContent) a.textContent = b.textContent; return; }
  filhos(a, b);
}

function filhos(a, b) {
  const novos = Array.prototype.slice.call(b.childNodes), porId = {};
  for (let n = a.firstChild; n; n = n.nextSibling) if (n.id) porId[n.id] = n;
  novos.forEach((nn, i) => {
    const atual = a.childNodes[i];
    let par = null;
    if (nn.nodeType === 1 && nn.id && porId[nn.id] && porId[nn.id].parentNode === a) par = porId[nn.id];
    else if (atual && !(atual.nodeType === 1 && atual.id && !(nn.nodeType === 1 && nn.id === atual.id)) && mesmoTipo(atual, nn)) par = atual;
    if (par && ehTroca(nn)) par = null;
    if (!par) { NOVOS.add(nn); a.insertBefore(nn, atual || null); return; }
    if (par !== atual) a.insertBefore(par, atual || null);
    nodo(par, nn);
  });
  while (a.childNodes.length > novos.length) a.removeChild(a.lastChild);
}

// Campos que já existiam voltam ao valor que o HTML diz (como o innerHTML fazia), menos o campo em que a pessoa está digitando.
function dentroDeNovo(el) { for (let n = el; n; n = n.parentNode) if (NOVOS.has(n)) return true; return false; }
function campos(raiz) {
  const foco = document.activeElement, lista = raiz.querySelectorAll('input,textarea,select');
  for (let i = 0; i < lista.length; i++) {
    const el = lista[i];
    if (el === foco || dentroDeNovo(el)) continue;
    if (el.tagName === 'SELECT') { for (let k = 0; k < el.options.length; k++) { const o = el.options[k]; if (o.selected !== o.defaultSelected) o.selected = o.defaultSelected; } continue; }
    if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked !== el.defaultChecked) el.checked = el.defaultChecked; continue; }
    if (el.type === 'file') continue;
    if (el.value !== el.defaultValue) el.value = el.defaultValue;
  }
}

export function morphHtml(pai, html) {
  NOVOS = new WeakSet();
  const molde = pai.cloneNode(false);
  molde.innerHTML = html;
  filhos(pai, molde);
  campos(pai);
}
/* EOF:morph */
