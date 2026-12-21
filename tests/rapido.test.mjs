import test from 'node:test';
import assert from 'node:assert/strict';
import { leRapido } from '../src/core/rapido.js';
const H = '2026-12-20'; // domingo
test('prova 14h amanhã', () => { const r = leRapido('prova 14h amanhã', H); assert.equal(r.titulo, 'Prova'); assert.equal(r.date, '2026-12-21'); assert.equal(r.ini, '14:00'); assert.equal(r.fim, '15:00'); assert.equal(r.diaInteiro, false); });
test('aula seg 8h-10h semanal', () => { const r = leRapido('aula seg 8h-10h semanal', H); assert.equal(r.date, '2026-12-21'); assert.equal(r.ini, '08:00'); assert.equal(r.fim, '10:00'); assert.equal(r.repete, true); assert.equal(r.tipo, 'aula'); });
test('data com barra, sem hora = dia inteiro', () => { const r = leRapido('Entregar relatório 05/01', H); assert.equal(r.date, '2027-01-05'); assert.equal(r.diaInteiro, true); assert.equal(r.titulo, 'Entregar relatório'); });
test('hora sem data usa hoje; minutos 14h30', () => { const r = leRapido('estudar hidrologia 19h30', H); assert.equal(r.date, H); assert.equal(r.ini, '19:30'); });
test('sem data nem hora ou hora inválida volta nulo', () => { assert.equal(leRapido('comprar café', H), null); assert.equal(leRapido('reunião 25h amanhã', H), null); assert.equal(leRapido('amanhã', H), null); });
test('quarta-feira e depois de amanhã', () => { assert.equal(leRapido('visita técnica quarta-feira 9h', H).date, '2026-12-23'); assert.equal(leRapido('prova depois de amanhã', H).date, '2026-12-22'); });
