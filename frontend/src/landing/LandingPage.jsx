import { useEffect, useRef, useState } from 'react'
import ClusterPersonaView from '../components/ClusterPersonaView'
import './landing.css'

const NUMBER_WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']

// Wharton clusters — fixed mapping. Cluster One = Red Lions, etc.
const CLUSTERS = [
  { label: 'Cluster One', mascot: 'Red Lions', color: '#a90533' },
  { label: 'Cluster Two', mascot: 'Green Dragons', color: '#2e7d4f' },
  { label: 'Cluster Three', mascot: 'Yellow Bees', color: '#d4a017' },
  { label: 'Cluster Four', mascot: 'Orange Tigers', color: '#e85d1f' },
]

const clusterLabel = (clusterId) => `Cluster ${NUMBER_WORDS[clusterId] || clusterId + 1}`
const clusterColor = (clusterId) => CLUSTERS[clusterId]?.color || '#990000'
const clusterMascot = (clusterId) => CLUSTERS[clusterId]?.mascot || ''

const OPTION_META = {
  A: {
    key: 'A',
    short: 'Option A',
    tabLabel: 'Option A \u00b7 Top-down',
    heading: 'Cluster by values, then build teams.',
    steps: [
      'Cluster all 864 students by Career Leader values.',
      'Move boundary students to equalize cluster sizes.',
      'Swap boundary students to equalize demographics across clusters \u2014 same split on gender, race, origin, and industry.',
      'Select the 144 Learning Teams from within each balanced cluster.',
      'Generate an identity for each cluster from its value profile.',
    ],
  },
  B: {
    key: 'B',
    short: 'Option B',
    tabLabel: 'Option B \u00b7 Bottom-up',
    heading: 'Handcraft teams first, cluster second.',
    steps: [
      'Handcraft the 144 Learning Teams as Wharton does today \u2014 every team diverse.',
      'Compute an average value vector for each Learning Team.',
      'Sort teams into the four clusters by similar team-level value profiles.',
      'Move teams between clusters as needed to keep cluster sizes roughly even.',
      'Diversity is maintained automatically from the bottom up.',
    ],
  },
}

function Hero({ onEnterTool }) {
  return (
    <section className="landing-hero">
      <div className="nav">
        <div className="mark">K-Meaningful Clustering</div>
        <a href="#" onClick={(e) => { e.preventDefault(); onEnterTool() }}>
          Upload your own data
        </a>
      </div>

      <p className="hero-intro">
        P3's value-based discussion brings the Wharton community together.
      </p>

      <h1>
        How can we use <span className="accent">AI</span> to create{' '}
        <span className="accent">deeper connection</span> from{' '}
        <span className="accent">Day&nbsp;1</span> ?
      </h1>

      <p className="lede">
        A values-based identity for each of Wharton's four clusters, built from
        Career Leader data we already collect. Using old-fashioned AI and storytelling
        to spark conversations that lead to deeper connections.
      </p>
    </section>
  )
}

function Scene() {
  return (
    <section className="scene-section">
      <div className="scene-inner">
        <div className="scene-header">
          <div className="eyebrow">The Dream</div>
          <h2>Pre-Term, with values from the start.</h2>
        </div>

        <div className="scene-beats">
          <div className="scene-beat today">
            <div className="beat-label">Pre-Term today</div>
            <p className="quote">
              Where are you from? What did you do before Wharton?
            </p>
          </div>

          <div className="scene-beat reimagined">
            <div className="beat-label">Pre-Term with values</div>
            <p className="quote">
              You're in Cluster Three? That's the social impact cluster, right?
              Apparently there's an AI algorithm that sorts us &mdash; is that really you?
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Proof() {
  return (
    <section className="proof-section">
      <div className="eyebrow">The Proof</div>
      <p className="pullquote">
        P3 already shows us what happens when Wharton students talk about
        what they <em>actually</em> value.
      </p>
      <div className="body">
        <p>
          The bonds P3 creates are different from anything ordinary small talk produces.
          This proposal asks a simple question: how do we let every first conversation
          at Wharton work the way P3 does?
        </p>
      </div>
    </section>
  )
}

function Idea() {
  return (
    <section className="idea-section">
      <div className="idea-inner">
        <div className="idea-header">
          <div className="eyebrow">The Idea</div>
          <h2>Career Leader, repurposed.</h2>
        </div>

        <div className="idea-steps">
          <div className="idea-step">
            <h3>Data we already collect</h3>
            <p>
              Career Leader captures each student's values and motivational profile.
              No new survey required.
            </p>
          </div>

          <div className="idea-step">
            <h3>Cluster by values</h3>
            <p>
              Group students with similar value profiles. Students who look different
              on paper often think alike.
            </p>
          </div>

          <div className="idea-step">
            <h3>Give each cluster an identity</h3>
            <p>
              Layer a values-based personality on top of the existing clusters.
              Something worth claiming from day one through graduation and beyond.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function PipelineTabs({ active, onChange }) {
  return (
    <div className="pipeline-tabs" role="tablist">
      {['A', 'B'].map((key) => (
        <button
          key={key}
          role="tab"
          aria-selected={active === key}
          className={`pipeline-tab ${active === key ? 'active' : ''}`}
          onClick={() => onChange(key)}
        >
          {OPTION_META[key].tabLabel}
        </button>
      ))}
    </div>
  )
}

function Pipelines() {
  return (
    <section className="pipelines-section">
      <div className="pipelines-inner">
        <div className="pipelines-header">
          <div className="eyebrow">The Implementation</div>
          <h2>Two ways to build it.</h2>
        </div>

        <div className="pipelines-grid">
          {['A', 'B'].map((key) => {
            const meta = OPTION_META[key]
            return (
              <div key={key} className={`pipeline-option ${key === 'A' ? 'a' : 'b'}`}>
                <div className="pipeline-option-label">{meta.tabLabel}</div>
                <h3>{meta.heading}</h3>
                <ol>
                  {meta.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function IdentityCard({ clusterId, option, classSummary }) {
  const persona = option.personas.find((p) => p.cluster_id === clusterId)
  const stats = option.cluster_statistics.find((s) => s.cluster_id === clusterId)
  const traits = stats?.defining_traits?.slice(0, 3) || []
  const size = stats?.size || 0
  const d = persona?.diversity || {}
  const color = clusterColor(clusterId)
  const mascot = clusterMascot(clusterId)

  const diversityStats = [
    { label: 'Female', value: d.pct_female, class: classSummary?.pct_female },
    { label: 'Int\u2019l', value: d.pct_international, class: classSummary?.pct_international },
    { label: 'BIPOC', value: d.pct_bipoc, class: classSummary?.pct_bipoc },
    { label: 'Non F/C', value: d.pct_outside_fc, class: classSummary?.pct_outside_fc },
  ]

  return (
    <div className="identity-card" style={{ '--card-color': color }}>
      <div className="card-header-row">
        <div className="cluster-identity">
          <span className="dot" style={{ background: color }} />
          <span className="cluster-name">{clusterLabel(clusterId)}</span>
          <span className="cluster-mascot">{mascot}</span>
        </div>
      </div>

      <div className="persona-section">
        <h3>{persona?.persona_name || '\u2014'}</h3>
        <p className="tagline">{persona?.short_description}</p>
        <div className="meta-row">
          <span className="size-pill">{size} students</span>
        </div>
      </div>

      <div className="traits">
        {traits.map((t, i) => {
          const sign = t.deviation > 0 ? '+' : '\u2212'
          const pct = Math.abs(t.deviation_pct).toFixed(0)
          return (
            <span className="trait-pill" key={i}>
              {t.trait}
              <span className="score">
                {t.cluster_mean.toFixed(1)} &middot; {sign}{pct}%
              </span>
            </span>
          )
        })}
      </div>

      <div className="diversity-strip">
        {diversityStats.map((ds) => {
          const delta = ds.value - (ds.class || 0)
          const deltaLabel = delta === 0 ? '\u00b10.0' : `${delta > 0 ? '+' : ''}${delta.toFixed(1)}`
          return (
            <div className="diversity-stat" key={ds.label}>
              <div className="stat-label">{ds.label}</div>
              <div className="stat-value">{ds.value}%</div>
              <div className="stat-delta">{deltaLabel}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AnalysisComparison({ optionA, optionB, classSummary }) {
  // Default view on the main page: Option B (bottom-up, Wharton-friendly).
  // The per-section toggles live inside the Full Tool below.
  const defaultOption = optionB

  return (
    <section className="identity-section">
      <div className="identity-inner">
        <div className="identity-header">
          <div className="eyebrow">The Analysis</div>
          <h2>Four clusters. Four personas, generated from each cluster's average values.</h2>
          <p>
            One card per Wharton cluster, showing the values-based identity that emerges
            from the bottom-up pipeline on a sample class of 800 students. Dig into the
            full analysis below to toggle Group Identities, Group Comparison, and the
            Visual Group Map between Option A and Option B.
          </p>
        </div>

        <div className="identity-grid">
          {[0, 1, 2, 3].map((clusterId) => (
            <IdentityCard
              key={clusterId}
              clusterId={clusterId}
              option={defaultOption}
              classSummary={classSummary}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function FullTool({ optionA, optionB }) {
  const [open, setOpen] = useState(false)

  return (
    <section className="tool-section">
      <div className="tool-toggle">
        <h3>Explore the full class.</h3>
        <p>
          Group Identities, Group Comparison, and Visual Group Map each have their own
          Option A / Option B toggle. Flip any section to see how the two pipelines reshape
          the same 800 students.
        </p>
        <button onClick={() => setOpen(!open)}>
          {open ? 'Hide' : 'Show'} full analysis
        </button>
      </div>
      {open && (
        <div className="tool-container">
          <ClusterPersonaView
            optionA={optionA}
            optionB={optionB}
            onBack={() => setOpen(false)}
          />
        </div>
      )}
    </section>
  )
}

function AiceBreakers() {
  return (
    <section className="aice-section">
      <div className="aice-inner">
        <div className="eyebrow"><span className="accent">AI</span>ce Breakers</div>
        <h2>
          "Dogfood" <span className="accent">AI</span> Thought-Leadership
        </h2>
        <div className="aice-body">
          <p>
            In the tech industry, "dogfooding" means using your own product on yourself
            before asking anyone else to. Microsoft runs on Windows. Google uses Gmail.
            The idea is simple: if you believe in what you're building, use it yourself first.
          </p>
          <p>
            For Wharton to be <em>the</em> AI school, Wharton should dogfood its AI
            thought-leadership. How is Wharton adopting AI to maximize the Wharton
            experience? K-Meaningful Clustering is one answer.
          </p>
          <p>
            It's an example of what we're calling an <strong><span className="accent">AI</span>ce
            Breaker</strong>: using AI to surface unexpected connections in large groups.
            Poll a crowd on what excites them about their work, what brings them satisfaction,
            or what they value. Cluster the responses. Give each group a personality.
            It's the physical manifestation of a BuzzFeed quiz, a way to help corporations,
            conferences, and cohorts get a quick sense of who's in the room and create
            faster connection when people don't have time to meet everyone.
          </p>
        </div>
      </div>
    </section>
  )
}

function Close() {
  return (
    <section className="close-section">
      <div className="eyebrow">Next step</div>
      <h2>
        Let's change the conversation <span className="accent">together.</span>
      </h2>
      <div className="closing-body">
        <p>
          A better first conversation could unlock a whole new Wharton experience.
          A small tweak. A dash of AI. The kind of ingenuity and excitement
          Wharton has built its brand on.
        </p>
      </div>
      <a
        className="close-cta"
        href="mailto:rmb1@wharton.upenn.edu?subject=K-Meaningful%20Clustering%20%E2%80%94%20Let%27s%20explore%20what%27s%20possible"
      >
        Let's explore what's possible
      </a>

      <div className="close-footer">
        <div>K-Meaningful Clustering &middot; A proof of concept</div>
        <div className="fine-print">
          Built by Ryan Bergamini &middot;{' '}
          <a href="mailto:rmb1@wharton.upenn.edu">rmb1@wharton.upenn.edu</a>
        </div>
      </div>
    </section>
  )
}

function LandingPage({ onEnterTool }) {
  const [data, setData] = useState(null) // { class_summary, option_a, option_b }
  const [error, setError] = useState(null)
  const fetchedRef = useRef(false)

  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true

    fetch('/sample-clustered.json')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then(setData)
      .catch((e) => setError(e.message))
  }, [])

  return (
    <div className="landing">
      <Hero onEnterTool={onEnterTool} />
      <Scene />
      <Proof />
      <Idea />
      <AiceBreakers />
      <Pipelines />

      {error && (
        <div className="demo-loading">Failed to load sample data: {error}</div>
      )}
      {!error && !data && (
        <div className="demo-loading">
          <span className="spinner" />
          Loading sample class&hellip;
        </div>
      )}
      {data && (
        <>
          <AnalysisComparison
            optionA={data.option_a}
            optionB={data.option_b}
            classSummary={data.class_summary}
          />
          <FullTool optionA={data.option_a} optionB={data.option_b} />
        </>
      )}

      <Close />
    </div>
  )
}

export default LandingPage
