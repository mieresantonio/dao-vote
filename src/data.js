// Datos 100 % simulados: ninguna propuesta, voto ni resultado es real.
const inDays = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d
}

export const USER_VP = 100

export const CATEGORIES = ['Tesorería', 'Protocolo', 'Comunidad', 'Subvenciones', 'Seguridad']

export const INITIAL_PROPOSALS = [
  {
    id: 'p1',
    title: 'Crear un fondo comunitario para subvenciones',
    description:
      'Destinar 120.000 USDC de ejemplo (simulados, sin valor real) de la tesorería a un fondo trimestral para financiar proyectos construidos por la comunidad: herramientas, tutoriales y eventos.',
    category: 'Tesorería',
    status: 'activa',
    deadline: inDays(5),
    votes: { favor: 1240, contra: 310, abstencion: 120 },
    quorum: 1500,
  },
  {
    id: 'p2',
    title: 'Reducir la comisión del protocolo del 0,30\u00A0% al 0,20\u00A0%',
    description:
      'Bajar la comisión por intercambio para atraer más volumen. La diferencia se compensaría con el aumento esperado de operaciones, según la simulación incluida en el debate.',
    category: 'Protocolo',
    status: 'activa',
    deadline: inDays(2),
    votes: { favor: 860, contra: 640, abstencion: 90 },
    quorum: 1500,
  },
  {
    id: 'p3',
    title: 'Financiar la traducción de la documentación a 5 idiomas',
    description:
      'Contratar traductores de la comunidad para publicar la documentación en español, portugués, francés, alemán y japonés, con revisión por pares antes de publicar.',
    category: 'Comunidad',
    status: 'activa',
    deadline: inDays(9),
    votes: { favor: 420, contra: 180, abstencion: 60 },
    quorum: 1000,
  },
  {
    id: 'p4',
    title: 'Aprobar la auditoría de seguridad del contrato de tesorería',
    description:
      'Encargar una auditoría externa completa del contrato que custodia los fondos de la tesorería antes de cualquier despliegue nuevo. Votación ya cerrada.',
    category: 'Seguridad',
    status: 'cerrada',
    deadline: inDays(-4),
    votes: { favor: 2100, contra: 150, abstencion: 80 },
    quorum: 1500,
  },
  {
    id: 'p5',
    title: 'Cambiar el nombre del token de gobernanza',
    description:
      'Renombrar el token de gobernanza para hacerlo más fácil de recordar. La mayoría simulada votó en contra por el coste de actualizar documentación y listados.',
    category: 'Comunidad',
    status: 'cerrada',
    deadline: inDays(-11),
    votes: { favor: 400, contra: 980, abstencion: 110 },
    quorum: 1000,
  },
  {
    id: 'p6',
    title: 'Asignar 50.000 USDC de ejemplo (simulados) al programa de embajadores',
    description:
      'Crear un programa de embajadores con recompensas mensuales. La votación quedó muy igualada y no alcanzó el quórum mínimo, por lo que no se aprobó.',
    category: 'Subvenciones',
    status: 'cerrada',
    deadline: inDays(-7),
    votes: { favor: 700, contra: 690, abstencion: 40 },
    quorum: 1500,
  },
]

// Regla de decisión: se aprueba solo si hay más votos a favor que en
// contra Y el total emitido alcanza el quórum. Las abstenciones cuentan
// para el quórum, pero no inclinan el resultado. En caso de empate a favor
// y en contra con quórum, la propuesta NO se aprueba (no hay mayoría a
// favor): outcome() la agrupa en 'rechazada' a efectos de conteo, pero el
// texto visible distingue el empate y no afirma que hubo más votos en
// contra (ver el veredicto en App.jsx).
export function totalVotes(votes) {
  return votes.favor + votes.contra + votes.abstencion
}

export function quorumReached(proposal) {
  return totalVotes(proposal.votes) >= proposal.quorum
}

export function outcome(proposal) {
  if (!quorumReached(proposal)) return 'sin-quorum'
  return proposal.votes.favor > proposal.votes.contra ? 'aprobada' : 'rechazada'
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('es', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function daysLeft(date) {
  return Math.ceil((date - new Date()) / 86_400_000)
}
