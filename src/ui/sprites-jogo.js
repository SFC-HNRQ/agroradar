// sprites-jogo.js — pixel art da gamificação: planta murcha, gota de rega, guarda-chuva, bandeira, acessórios do Brotinho e selos.
import { desenha } from './sprites.js';

const MURCHO = ['........', '........', '.x....x.', '..xxxx..', '...xx...', '...bb...', '..bbbb..', '.bBBBBb.'];
const GOTA = ['...aa...', '...aa...', '..aaaa..', '.aaaaaa.', '.aaaaaa.', '.aaaaaa.', '..aaaa..', '........'];
const CHUVA = ['..cccc..', '.cccccc.', 'cccccccc', '...bb...', '...bb...', '...bb...', '.bbb....', '........'];
const BANDEIRA = ['.bGGGG..', '.bGGGg..', '.bGGg...', '.b......', '.b......', '.b......', '.b......', 'bbb.....'];
const ESCUDO = ['.BBBBBB.', 'BBBBBBBB', 'BBBBBBBB', 'BBBBBBBB', '.BBBBBB.', '..BBBB..', '...BB...', '........'];
const ESCUDO_VAZIO = ['.xxxxxx.', 'x......x', 'x......x', 'x......x', '.x....x.', '..x..x..', '...xx...', '........'];
const GLIFOS = {
  primeira: ['....', '.GG.', '.gg.', '.bb.'], tres: ['.G.G', 'GGGG', '.g.g', '.b.b'], sete: ['G.G.', 'GGGG', 'gggg', 'bbbb'],
  h15: ['.kk.', 'k..k', 'k.kk', '.kk.'], h40: ['.kk.', 'k.kk', 'kkkk', '.kk.'], h100: ['kkkk', 'k..k', 'k..k', 'kkkk'],
  planta: ['.GG.', 'GggG', '.gg.', '.bb.'], brotos: ['G.G.', 'gGgG', 'g.g.', 'bbbb'], q50: ['kkk.', '..k.', '.k..', '.k..'],
  bandeira: ['.GGG', '.Gg.', '.b..', '.b..'], revisor: ['kkk.', 'k..k', 'kkk.', 'k..k'], preciso: ['.kk.', 'kppk', 'kppk', '.kk.'], cert1: ['kkkk', 'k..k', 'kGGk', 'kkkk'], cert3: ['k.k.', 'kkkk', 'GGGG', 'kkkk'], ingles: ['.kk.', 'kGGk', 'kGGk', '.kk.']
};
const MOEDA = ['..yyyy..', '.yYYYYy.', 'yYYyyYYy', 'yYYyYYYy', 'yYYyYYYy', 'yYYyyYYy', '.yYYYYy.', '..yyyy..'];
export function spMoeda(esc) { return desenha(MOEDA, esc || 2, 'ouro'); }
export function spMurcho(esc) { return desenha(MURCHO, esc || 2, 'precisa de revisão'); }
export function spGota(cheia, esc) { return desenha(cheia ? GOTA : GOTA.map(l => l.replace(/a/g, 'x')), esc || 2, cheia ? 'dia regado' : 'dia sem rega'); }
export function spGuardaChuva(esc) { return desenha(CHUVA, esc || 2, 'guarda-chuva'); }
export function spBandeira(esc) { return desenha(BANDEIRA, esc || 2, 'campo conquistado'); }
export function spSelo(id, ganho, esc) {
  const base = (ganho ? ESCUDO : ESCUDO_VAZIO).map(l => l.split(''));
  if (ganho && GLIFOS[id]) GLIFOS[id].forEach((ln, y) => { for (let x = 0; x < 4; x++) if (ln[x] !== '.') base[y + 1][x + 2] = ln[x]; });
  return desenha(base.map(l => l.join('')), esc || 3, ganho ? 'selo ' + id : 'selo bloqueado');
}
/* EOF:sprites-jogo */
