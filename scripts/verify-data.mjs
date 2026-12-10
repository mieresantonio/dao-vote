#!/usr/bin/env node
/**
 * Verificación ligera de invariantes — dao-vote
 * Sin dependencias: solo Node estándar.
 * Uso: node scripts/verify-data.mjs   (o `npm test`)
 * Sale con código 0 si todo pasa, ≠0 nombrando el invariante roto.
 *
 * Qué se importa de verdad: el módulo REAL src/data.js (ruta
 * ../src/data.js) — INITIAL_PROPOSALS, CATEGORIES, USER_VP y las
 * funciones totalVotes/quorumReached/outcome que se comprueban son
 * las de la app, sin copias de los datos.
 *
 * Lo que vive en src/App.jsx (filtros, veredicto visible, defensa de
 * vote(), resumen y creación) se verifica con el patrón de ancla de
 * nft-studio (Ciclo 7): el fuente debe contener las claves, ramas y
 * guardas exactas — si cambian en la app, el ancla falla aquí — y la
 * expresión de filtrado anclada se aplica a los datos reales.
 *
 * Invariantes (verificados de primera mano en los Ciclos 1, 3 y 5):
 *  - filtros por estado: todas 6 / activa 3 (p1, p2, p3) / cerrada 3
 *    (p4, p5, p6) — regresión permanente de D-A1 (claves en singular)
 *  - regla de aprobación ejecutada con el módulo real: cerradas →
 *    p4 aprobada, p5 rechazada (más en contra), p6 sin quórum
 *    (1.430 < 1.500); las abstenciones cuentan para el quórum pero
 *    no inclinan el resultado
 *  - veredicto de empate VERAZ (Ciclo 3): con quórum y favor ===
 *    contra, outcome() agrupa en 'rechazada' a efectos de conteo,
 *    pero el texto visible de la tarjeta es la rama de empate
 *    («no aprobada por empate»), nunca «más votos en contra»
 *  - categoría «Subvenciones» (antes «Grants», Ciclo 3): sin restos
 *    de «Grants» en datos ni en App.jsx
 *  - USDC marcado «de ejemplo (simulados)» en los 2 únicos sitios
 *    que lo citan (p1 en la descripción, p6 en el título, Ciclo 5)
 *  - defensa en vote() (Ciclo 5): no vota si ya votó, si la propuesta
 *    no existe, si no está 'activa' o si la opción no es válida; el
 *    voto suma exactamente USER_VP = 100 VP simulados
 *
 * D-B7 SIGUE ABIERTA (decisión de gobernanza pendiente de Antonio):
 * derivar el estado de la propuesta desde su fecha límite NO está
 * implementado ni se fija aquí como resuelto. Este script comprueba
 * solo el comportamiento ACTUAL documentado — el estado es el campo
 * `status` almacenado en los datos y los filtros cuentan sobre ese
 * campo — sin afirmar nada sobre lo que debería pasar al vencer un
 * plazo. Que deadline y status coexistan sin derivación es el estado
 * actual, no una invariante de diseño aprobada.
 *
 * Todo es dato de ejemplo simulado: sin wallets, claves ni fondos reales.
 */
import { readFileSync } from 'node:fs'
import {
  CATEGORIES,
  INITIAL_PROPOSALS,
  USER_VP,
  outcome,
  quorumReached,
  totalVotes,
} from '../src/data.js'

let failures = 0
let total = 0
function check(cond, msg) {
  total++
  if (cond) {
    console.log(`  ✓ ${msg}`)
  } else {
    console.error(`  ✗ ${msg}`)
    failures++
  }
}
function section(name) { console.log(`\n${name}`) }

console.log('dao-vote — verificación de invariantes (todo simulado)')

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const dataSource = readFileSync(new URL('../src/data.js', import.meta.url), 'utf8')

section('Datos reales importados: integridad')
check(INITIAL_PROPOSALS.length === 6, `propuestas = 6 (actual: ${INITIAL_PROPOSALS.length})`)
check(
  INITIAL_PROPOSALS.map((p) => p.id).join(',') === 'p1,p2,p3,p4,p5,p6',
  `ids en orden p1..p6 (actual: ${INITIAL_PROPOSALS.map((p) => p.id).join(', ')})`,
)
check(new Set(INITIAL_PROPOSALS.map((p) => p.id)).size === 6, 'ids únicos')
for (const p of INITIAL_PROPOSALS) {
  check(
    typeof p.title === 'string' && p.title.trim() !== '' &&
      typeof p.description === 'string' && p.description.trim() !== '' &&
      CATEGORIES.includes(p.category) && ['activa', 'cerrada'].includes(p.status) &&
      p.deadline instanceof Date && p.quorum > 0 &&
      p.votes.favor >= 0 && p.votes.contra >= 0 && p.votes.abstencion >= 0,
    `${p.id}: campos completos, categoría válida, estado almacenado «${p.status}», quórum ${p.quorum} VP`,
  )
}
check(USER_VP === 100, `poder de voto del usuario = 100 VP simulados (actual: ${USER_VP})`)

section('Categorías: «Subvenciones», sin «Grants» (Ciclo 3)')
check(
  CATEGORIES.join('|') === 'Tesorería|Protocolo|Comunidad|Subvenciones|Seguridad',
  `categorías = las 5 en español (actual: ${CATEGORIES.join(', ')})`,
)
check(
  INITIAL_PROPOSALS.find((p) => p.id === 'p6').category === 'Subvenciones',
  'p6 es de categoría «Subvenciones»',
)
check(
  !dataSource.includes('Grants') && !appSource.includes('Grants'),
  'sin restos de «Grants» en src/data.js ni en src/App.jsx',
)
check(
  appSource.includes('Subvenciones: Gift'),
  'ancla: App.jsx mapea el icono de «Subvenciones» (clave renombrada también ahí)',
)

section('Filtros por estado (Ciclo 1, D-A1): expresión anclada aplicada a los datos reales')
check(
  appSource.includes("filter === 'todas' || p.status === filter"),
  'ancla: el filtrado compara p.status contra la clave de filtro (o «todas»)',
)
const filterKeys = [...appSource.matchAll(/\['(\w+)', '(Todas|Activas|Cerradas)'\]/g)].map((m) => m[1])
check(
  filterKeys.join(',') === 'todas,activa,cerrada',
  `claves de filtro extraídas del fuente = todas, activa, cerrada — en SINGULAR, como los status (actual: ${filterKeys.join(', ')})`,
)
// Expresión de filtrado anclada, aplicada a los datos reales importados:
const filteredBy = (key) => INITIAL_PROPOSALS.filter((p) => key === 'todas' || p.status === key)
check(filteredBy('todas').length === 6, `filtro «todas» → 6 propuestas (actual: ${filteredBy('todas').length})`)
check(
  filteredBy('activa').map((p) => p.id).join(',') === 'p1,p2,p3',
  `filtro «activa» → 3: p1, p2, p3 (actual: ${filteredBy('activa').map((p) => p.id).join(', ')})`,
)
check(
  filteredBy('cerrada').map((p) => p.id).join(',') === 'p4,p5,p6',
  `filtro «cerrada» → 3: p4, p5, p6 (actual: ${filteredBy('cerrada').map((p) => p.id).join(', ')})`,
)

section('Regla de aprobación con el módulo real (totales, quórum y outcome)')
const EXPECTED = {
  p1: { total: 1670, quorum: true },
  p2: { total: 1590, quorum: true },
  p3: { total: 660, quorum: false },
  p4: { total: 2330, quorum: true, outcome: 'aprobada' },
  p5: { total: 1490, quorum: true, outcome: 'rechazada' },
  p6: { total: 1430, quorum: false, outcome: 'sin-quorum' },
}
for (const p of INITIAL_PROPOSALS) {
  const e = EXPECTED[p.id]
  check(totalVotes(p.votes) === e.total, `${p.id}: total emitido = ${e.total} VP (actual: ${totalVotes(p.votes)})`)
  check(quorumReached(p) === e.quorum, `${p.id}: quórum ${e.quorum ? 'alcanzado' : 'NO alcanzado'} (${totalVotes(p.votes)} de ${p.quorum} VP)`)
  if (e.outcome) {
    check(outcome(p) === e.outcome, `${p.id} (cerrada): outcome = «${e.outcome}» (actual: «${outcome(p)}»)`)
  }
}
// Las abstenciones cuentan para el quórum, pero no inclinan el resultado:
const abstQuorum = { votes: { favor: 600, contra: 500, abstencion: 400 }, quorum: 1500 }
check(
  totalVotes(abstQuorum.votes) === 1500 && quorumReached(abstQuorum) && outcome(abstQuorum) === 'aprobada',
  'sintético 600/500/400 con quórum 1.500: la abstención suma al quórum (1.500) y gana el favor',
)
const abstNoTilt = { votes: { favor: 500, contra: 600, abstencion: 400 }, quorum: 1500 }
check(
  outcome(abstNoTilt) === 'rechazada',
  'sintético 500/600/400 con quórum: la abstención no inclina — manda el contra',
)

section('Resumen derivado (misma fórmula que el useMemo anclado)')
check(
  appSource.includes("const closed = proposals.filter((p) => p.status === 'cerrada')") &&
    appSource.includes("closed.filter((p) => outcome(p) === 'aprobada').length"),
  'ancla: el resumen calcula «closed» dentro del useMemo y cuenta aprobadas entre las cerradas (Ciclo 5)',
)
{
  const closed = INITIAL_PROPOSALS.filter((p) => p.status === 'cerrada')
  const approved = closed.filter((p) => outcome(p) === 'aprobada').length
  const summary = {
    total: INITIAL_PROPOSALS.length,
    active: INITIAL_PROPOSALS.filter((p) => p.status === 'activa').length,
    approved,
    rejected: closed.length - approved,
  }
  check(
    summary.total === 6 && summary.active === 3 && summary.approved === 1 && summary.rejected === 2,
    `resumen sobre los datos reales = 6 totales / 3 activas / 1 aprobada / 2 rechazadas (actual: ${summary.total}/${summary.active}/${summary.approved}/${summary.rejected})`,
  )
}

section('Veredicto de empate veraz (Ciclo 3, D-B1)')
const tie = { votes: { favor: 800, contra: 800, abstencion: 100 }, quorum: 1500 }
check(
  totalVotes(tie.votes) === 1700 && quorumReached(tie),
  'empate sintético: 800/800/100 = 1.700 VP, quórum alcanzado',
)
check(
  outcome(tie) === 'rechazada',
  "empate con quórum: outcome() lo agrupa en 'rechazada' SOLO a efectos de conteo (sin mayoría a favor no se aprueba)",
)
check(
  outcome({ votes: { favor: 100, contra: 100, abstencion: 0 }, quorum: 1500 }) === 'sin-quorum',
  'empate SIN quórum: outcome = «sin-quorum» (el empate no se disfraza de otra cosa)',
)
check(
  appSource.includes('proposal.votes.favor === proposal.votes.contra ? ('),
  'ancla: el veredicto visible elige su texto comparando favor y contra de la propuesta real',
)
check(
  appSource.includes('Resultado: no aprobada por empate'),
  'ancla: el texto de empate existe en App.jsx («Resultado: no aprobada por empate… sin mayoría a favor no se aprueba»)',
)
check(
  appSource.includes('sin mayoría a favor no se aprueba'),
  'ancla: el texto de empate explica el porqué (sin mayoría a favor no se aprueba)',
)
check(
  appSource.includes('Resultado: rechazada (más votos en contra)'),
  'ancla: «rechazada (más votos en contra)» existe SOLO como la otra rama (contra > favor, caso p5)',
)

section('USDC marcado como de ejemplo donde se cita (Ciclo 5, D-B2)')
const usdcMentions = INITIAL_PROPOSALS.filter((p) => `${p.title} ${p.description}`.includes('USDC'))
check(
  usdcMentions.map((p) => p.id).join(',') === 'p1,p6',
  `propuestas que citan USDC = 2: p1 y p6 (actual: ${usdcMentions.map((p) => p.id).join(', ')})`,
)
for (const p of usdcMentions) {
  check(
    `${p.title} ${p.description}`.includes('USDC de ejemplo') &&
      /USDC de ejemplo \(simulados/.test(`${p.title} ${p.description}`),
    `${p.id}: su USDC va marcado «de ejemplo (simulados…)» en el propio texto`,
  )
}

section('Defensa en vote() y creación de propuestas (Ciclo 5, D-B6)')
check(appSource.includes('if (userVotes[id]) return'), 'ancla: vote() no vota dos veces en la misma propuesta')
check(
  appSource.includes("if (!target || target.status !== 'activa') return"),
  'ancla: vote() devuelve sin votar si la propuesta no existe o no está activa (no confía solo en la UI)',
)
check(
  appSource.includes("if (!['favor', 'contra', 'abstencion'].includes(option)) return"),
  'ancla: vote() devuelve sin votar si la opción no es favor/contra/abstencion',
)
check(
  appSource.includes('[option]: p.votes[option] + USER_VP'),
  'ancla: el voto suma exactamente USER_VP (100 VP simulados) a la opción elegida',
)
check(
  appSource.includes("status: 'activa',") && appSource.includes('votes: { favor: 0, contra: 0, abstencion: 0 }') &&
    appSource.includes('quorum: 1000') && appSource.includes('deadline.setDate(deadline.getDate() + 7)') &&
    appSource.includes("setFilter('todas')"),
  'ancla: crear propuesta la deja activa, con 0 votos, quórum 1.000 VP, plazo de 7 días y filtro en «todas»',
)

section('D-B7: constancia de decisión pendiente (no resuelta, no fijada)')
check(
  INITIAL_PROPOSALS.every((p) => typeof p.status === 'string' && p.deadline instanceof Date),
  'comportamiento ACTUAL: cada propuesta trae su status almacenado y su deadline como datos separados (sin derivación comprobada ni afirmada)',
)
console.log('  · NOTA: D-B7 (derivar el estado desde la fecha límite) sigue ABIERTA, pendiente de decisión de gobernanza de Antonio. Este script no la implementa ni la da por resuelta.')

console.log('')
if (failures > 0) {
  console.error(`FALLO: ${failures} de ${total} comprobación(es) no superada(s) en dao-vote.`)
  process.exit(1)
}
console.log(`OK: todos los invariantes de dao-vote se cumplen (${total} comprobaciones: filtros 6/3/3 con el módulo real, regla de aprobación y quórum, empate declarado empate, «Subvenciones», USDC de ejemplo, defensa en vote()). D-B7 queda abierta, sin fijar.`)
