import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Coins,
  Filter,
  Landmark,
  MinusCircle,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Users,
  Vote,
  Wallet,
  XCircle,
  Gift,
  Settings2,
  Inbox,
  FlaskConical,
  ChevronDown,
  Sparkles,
} from 'lucide-react'
import {
  CATEGORIES,
  INITIAL_PROPOSALS,
  USER_VP,
  daysLeft,
  formatDate,
  outcome,
  quorumReached,
  totalVotes,
} from './data.js'

const CATEGORY_ICONS = {
  Tesorería: Landmark,
  Protocolo: Settings2,
  Comunidad: Users,
  Subvenciones: Gift,
  Seguridad: ShieldCheck,
}

const VOTE_LABEL = { favor: 'A favor', contra: 'En contra', abstencion: 'Abstención' }

const fmt = (n) => new Intl.NumberFormat('es').format(n)

function ProposalCard({ proposal, userVote, onVote }) {
  const total = totalVotes(proposal.votes)
  const reached = quorumReached(proposal)
  const result = outcome(proposal)
  const pct = (v) => (total === 0 ? 0 : Math.round((v / total) * 100))
  const left = daysLeft(proposal.deadline)
  const Icon = CATEGORY_ICONS[proposal.category] ?? Vote

  return (
    <article className="card">
      <div className="card-top">
        <span className="category">
          <Icon size={14} aria-hidden /> {proposal.category}
        </span>
        <span className={`status status-${proposal.status}`}>
          {proposal.status === 'activa' ? 'Activa' : 'Cerrada'}
        </span>
      </div>

      <h3>{proposal.title}</h3>
      <p className="desc">{proposal.description}</p>

      <p className="deadline">
        <Clock3 size={14} aria-hidden />
        {proposal.status === 'activa'
          ? left <= 0
            ? 'Cierra hoy'
            : `Cierra en ${left} ${left === 1 ? 'día' : 'días'} · ${formatDate(proposal.deadline)}`
          : `Cerró el ${formatDate(proposal.deadline)}`}
      </p>

      <div className="results" aria-label="Resultados de la votación">
        <div className="bar" role="img" aria-label={`A favor ${pct(proposal.votes.favor)} %, en contra ${pct(proposal.votes.contra)} %, abstención ${pct(proposal.votes.abstencion)} %`}>
          {proposal.votes.favor > 0 && (
            <span className="seg seg-favor" style={{ width: `${pct(proposal.votes.favor)}%` }} />
          )}
          {proposal.votes.contra > 0 && (
            <span className="seg seg-contra" style={{ width: `${pct(proposal.votes.contra)}%` }} />
          )}
          {proposal.votes.abstencion > 0 && (
            <span className="seg seg-abst" style={{ width: `${pct(proposal.votes.abstencion)}%` }} />
          )}
        </div>
        <ul className="tally">
          <li className="tally-favor">
            <ThumbsUp size={14} aria-hidden /> A favor <strong>{fmt(proposal.votes.favor)} VP</strong> · {pct(proposal.votes.favor)} %
          </li>
          <li className="tally-contra">
            <ThumbsDown size={14} aria-hidden /> En contra <strong>{fmt(proposal.votes.contra)} VP</strong> · {pct(proposal.votes.contra)} %
          </li>
          <li className="tally-abst">
            <MinusCircle size={14} aria-hidden /> Abstención <strong>{fmt(proposal.votes.abstencion)} VP</strong> · {pct(proposal.votes.abstencion)} %
          </li>
        </ul>
      </div>

      <div className="quorum">
        <div className="quorum-head">
          <span>
            Poder emitido: <strong>{fmt(total)} VP</strong> de {fmt(proposal.quorum)} VP de quórum
          </span>
          <span className={`quorum-state ${reached ? 'ok' : 'pending'}`}>
            {reached ? (
              <><BadgeCheck size={14} aria-hidden /> Quórum alcanzado</>
            ) : (
              <><CircleAlert size={14} aria-hidden /> Quórum pendiente</>
            )}
          </span>
        </div>
        <div className="quorum-bar">
          <span style={{ width: `${Math.min(100, Math.round((total / proposal.quorum) * 100))}%` }} />
        </div>
        {proposal.status === 'cerrada' && (
          <p className={`verdict verdict-${result}`}>
            {result === 'aprobada' && <><CheckCircle2 size={15} aria-hidden /> Resultado: aprobada (más votos a favor y quórum alcanzado)</>}
            {result === 'rechazada' && (proposal.votes.favor === proposal.votes.contra ? (
              <><XCircle size={15} aria-hidden /> Resultado: no aprobada por empate ({fmt(proposal.votes.favor)} VP a favor y {fmt(proposal.votes.contra)} VP en contra; sin mayoría a favor no se aprueba)</>
            ) : (
              <><XCircle size={15} aria-hidden /> Resultado: rechazada (más votos en contra)</>
            ))}
            {result === 'sin-quorum' && <><ShieldAlert size={15} aria-hidden /> Resultado: rechazada — no alcanzó el quórum mínimo</>}
          </p>
        )}
      </div>

      {proposal.status === 'activa' ? (
        userVote ? (
          <p className="my-vote">
            <BadgeCheck size={16} aria-hidden /> Ya votaste: <strong>{VOTE_LABEL[userVote]}</strong> con {USER_VP} VP (simulado). Un voto por propuesta.
          </p>
        ) : (
          <div className="vote-row" role="group" aria-label={`Votar en ${proposal.title}`}>
            <button className="btn btn-favor" onClick={() => onVote(proposal.id, 'favor')}>
              <ThumbsUp size={16} aria-hidden /> A favor
            </button>
            <button className="btn btn-contra" onClick={() => onVote(proposal.id, 'contra')}>
              <ThumbsDown size={16} aria-hidden /> En contra
            </button>
            <button className="btn btn-abst" onClick={() => onVote(proposal.id, 'abstencion')}>
              <MinusCircle size={16} aria-hidden /> Abstención
            </button>
          </div>
        )
      ) : (
        <p className="closed-note">
          <XCircle size={15} aria-hidden /> Votación cerrada: esta propuesta ya no admite votos porque su plazo terminó el {formatDate(proposal.deadline)}.
        </p>
      )}
    </article>
  )
}

export default function App() {
  const [proposals, setProposals] = useState(INITIAL_PROPOSALS)
  const [userVotes, setUserVotes] = useState({})
  const [filter, setFilter] = useState('todas')
  const [formOpen, setFormOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [createdMsg, setCreatedMsg] = useState('')

  const summary = useMemo(() => {
    // «closed» se calcula dentro del memo: fuera, se recreaba en cada
    // render y la memoización nunca reutilizaba nada (D-B6).
    const closed = proposals.filter((p) => p.status === 'cerrada')
    const approved = closed.filter((p) => outcome(p) === 'aprobada').length
    const rejected = closed.length - approved
    return {
      total: proposals.length,
      active: proposals.filter((p) => p.status === 'activa').length,
      approved,
      rejected,
    }
  }, [proposals])

  const filtered = proposals.filter(
    (p) => filter === 'todas' || p.status === filter
  )

  const vote = (id, option) => {
    if (userVotes[id]) return
    // Defensa (D-B6): no confiar solo en la UI — solo se vota en
    // propuestas activas y con una opción válida.
    const target = proposals.find((p) => p.id === id)
    if (!target || target.status !== 'activa') return
    if (!['favor', 'contra', 'abstencion'].includes(option)) return
    setProposals((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, votes: { ...p.votes, [option]: p.votes[option] + USER_VP } }
          : p
      )
    )
    setUserVotes((prev) => ({ ...prev, [id]: option }))
  }

  const createProposal = (e) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) return
    const deadline = new Date()
    deadline.setDate(deadline.getDate() + 7)
    setProposals((prev) => [
      {
        id: `user-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        category,
        status: 'activa',
        deadline,
        votes: { favor: 0, contra: 0, abstencion: 0 },
        quorum: 1000,
      },
      ...prev,
    ])
    setCreatedMsg(`Propuesta «${title.trim()}» creada como activa, con 0 votos y quórum de 1.000 VP.`)
    setTitle('')
    setDescription('')
    setCategory(CATEGORIES[0])
    setFilter('todas')
    setFormOpen(false)
  }

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-inner">
          <div>
            <p className="eyebrow">
              <FlaskConical size={14} aria-hidden /> Simulador · datos de ejemplo
            </p>
            <h1>
              <Vote size={30} aria-hidden /> Aurora DAO — Votación
            </h1>
            <p className="hero-sub">
              Propuestas, quórum y resultados de una DAO ficticia. Todo lo que ves es
              simulado: no hay wallets reales, ni fondos, ni votos con efecto real.
            </p>
          </div>
          <div className="vp-card">
            <Wallet size={20} aria-hidden />
            <div>
              <span className="vp-label">Tu poder de voto (simulado)</span>
              <strong className="vp-value">{USER_VP} VP</strong>
              <span className="vp-note">Se aplica en cada propuesta; no se gasta ni se transfiere.</span>
            </div>
          </div>
        </div>
      </header>

      <main className="wrap">
        <section className="summary" aria-label="Resumen de resultados">
          <div className="stat">
            <span className="stat-num">{summary.total}</span>
            <span className="stat-label">Propuestas en total</span>
          </div>
          <div className="stat">
            <span className="stat-num">{summary.active}</span>
            <span className="stat-label">Activas para votar</span>
          </div>
          <div className="stat stat-ok">
            <CheckCircle2 size={18} aria-hidden />
            <span className="stat-num">{summary.approved}</span>
            <span className="stat-label">Cerradas aprobadas</span>
          </div>
          <div className="stat stat-bad">
            <XCircle size={18} aria-hidden />
            <span className="stat-num">{summary.rejected}</span>
            <span className="stat-label">Cerradas rechazadas</span>
          </div>
        </section>

        <p className="rule">
          <ShieldCheck size={15} aria-hidden />
          <span>
            <strong>Regla de aprobación:</strong> una propuesta cerrada se aprueba solo si
            tiene más votos a favor que en contra <em>y</em> alcanza el quórum. Las
            abstenciones cuentan para el quórum, pero no inclinan el resultado.
          </span>
        </p>

        {createdMsg && (
          <p className="created" role="status">
            <BadgeCheck size={16} aria-hidden /> {createdMsg}
          </p>
        )}

        <div className="toolbar">
          <div className="filters" role="group" aria-label="Filtrar por estado">
            <Filter size={15} aria-hidden />
            {[
              ['todas', 'Todas'],
              ['activa', 'Activas'],
              ['cerrada', 'Cerradas'],
            ].map(([key, label]) => (
              <button
                key={key}
                className={filter === key ? 'chip active' : 'chip'}
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
              >
                {label}
              </button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => setFormOpen((v) => !v)} aria-expanded={formOpen}>
            <PlusCircle size={16} aria-hidden /> Crear propuesta
            <ChevronDown size={15} aria-hidden className={formOpen ? 'rot' : ''} />
          </button>
        </div>

        {formOpen && (
          <form className="form-card" onSubmit={createProposal}>
            <h2><Sparkles size={18} aria-hidden /> Nueva propuesta (simulada)</h2>
            <p className="form-note">
              Se publicará como activa, con 0 votos, quórum de 1.000 VP y plazo de 7 días.
              No se envía a ninguna cadena: queda solo en esta simulación.
            </p>
            <label>
              Título
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej.: Crear un programa de becas para desarrolladores"
                maxLength={120}
                required
              />
            </label>
            <label>
              Descripción
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="¿Qué se propone y por qué?"
                rows={3}
                maxLength={500}
                required
              />
            </label>
            <label>
              Categoría
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <button className="btn btn-primary btn-full" type="submit" disabled={!title.trim() || !description.trim()}>
              <PlusCircle size={16} aria-hidden /> Publicar propuesta simulada
            </button>
          </form>
        )}

        {filtered.length === 0 ? (
          <div className="empty">
            <Inbox size={36} aria-hidden />
            <h2>Sin propuestas con este filtro</h2>
            <p>Cambia el filtro o crea una propuesta nueva para verla aquí.</p>
            <button className="btn btn-primary" onClick={() => setFilter('todas')}>
              Ver todas
            </button>
          </div>
        ) : (
          <section className="grid" aria-label="Propuestas">
            {filtered.map((p) => (
              <ProposalCard key={p.id} proposal={p} userVote={userVotes[p.id]} onVote={vote} />
            ))}
          </section>
        )}

        <footer className="foot">
          <Coins size={14} aria-hidden />
          <span>
            Simulador con fines educativos y de portafolio. Datos de ejemplo: ninguna
            votación aquí tiene efecto real, no se conecta ninguna wallet ni se mueve
            ningún fondo.
          </span>
        </footer>
      </main>
    </div>
  )
}
