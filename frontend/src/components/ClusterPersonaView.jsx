import { useState } from 'react'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import ClusterChart from './ClusterChart'
import './ClusterPersonaView.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function SectionToggle({ active, onChange }) {
  return (
    <div className="section-toggle" role="tablist">
      {['A', 'B'].map((key) => (
        <button
          key={key}
          role="tab"
          aria-selected={active === key}
          className={`section-toggle-btn ${active === key ? 'active' : ''}`}
          onClick={() => onChange(key)}
        >
          Option {key}
        </button>
      ))}
    </div>
  )
}

function ClusterPersonaView({
  clusterResult,
  optionA,
  optionB,
  onBack,
  onDataUpdate,
  initialPersonas = null,
}) {
  // Dual mode: both optionA and optionB provided. Each major section has its own toggle.
  const isDual = !!(optionA && optionB)

  const [idsOption, setIdsOption] = useState('B')
  const [cmpOption, setCmpOption] = useState('B')
  const [mapOption, setMapOption] = useState('B')

  const resolve = (option) => {
    if (!isDual) return clusterResult
    return option === 'A' ? optionA : optionB
  }

  const idsResult = resolve(idsOption)
  const cmpResult = resolve(cmpOption)
  const mapResult = resolve(mapOption)

  // Base result for drag-drop details. In dual mode we anchor on optionB.
  const baseResult = isDual ? optionB : clusterResult

  const [clusters, setClusters] = useState(() => {
    const clusterMap = {}
    baseResult.clustered_data.forEach((item, index) => {
      const cid = item.cluster
      if (!clusterMap[cid]) clusterMap[cid] = []
      clusterMap[cid].push({ ...item, originalIndex: index })
    })
    return clusterMap
  })

  const [showDetails, setShowDetails] = useState(false)
  const [showChart, setShowChart] = useState(true)
  const [localPersonas, setLocalPersonas] = useState(initialPersonas)
  const [generatingPersonas, setGeneratingPersonas] = useState(false)
  const [personaError, setPersonaError] = useState(null)

  // Effective personas: dual mode uses the section's option; single mode uses local state.
  const idsPersonas = isDual ? idsResult.personas : localPersonas
  const cmpPersonas = isDual ? cmpResult.personas : localPersonas

  const onDragEnd = (result) => {
    if (!result.destination) return
    const sourceCluster = parseInt(result.source.droppableId)
    const destCluster = parseInt(result.destination.droppableId)
    if (sourceCluster === destCluster) return

    const newClusters = { ...clusters }
    const [movedItem] = newClusters[sourceCluster].splice(result.source.index, 1)
    movedItem.cluster = destCluster
    if (!newClusters[destCluster]) newClusters[destCluster] = []
    newClusters[destCluster].splice(result.destination.index, 0, movedItem)

    setClusters(newClusters)

    if (onDataUpdate && !isDual) {
      const updatedData = Object.values(newClusters).flat()
      onDataUpdate({ ...clusterResult, clustered_data: updatedData })
    }
  }

  const generateClusterName = (result, stats, personas) => {
    if (personas) {
      const persona = personas.find((p) => p.cluster_id === stats.cluster_id)
      if (persona) return persona.persona_name
    }
    if (!stats.defining_traits || stats.defining_traits.length === 0) {
      return `Group ${stats.cluster_id + 1}`
    }
    const topTrait = stats.defining_traits[0]
    const direction = topTrait.deviation > 0 ? 'High' : 'Low'
    return `${direction} ${topTrait.trait}`
  }

  const handleGeneratePersonas = async () => {
    setGeneratingPersonas(true)
    setPersonaError(null)
    try {
      const response = await fetch(`${API_URL}/generate-personas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cluster_statistics: clusterResult.cluster_statistics,
          value_columns: clusterResult.value_columns,
        }),
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to generate personas')
      }
      const data = await response.json()
      setLocalPersonas(data.personas)
    } catch (error) {
      console.error('Error generating personas:', error)
      setPersonaError(error.message)
    } finally {
      setGeneratingPersonas(false)
    }
  }

  const baseStudentCount = baseResult.clustered_data.length
  const baseClusterCount = baseResult.n_clusters

  return (
    <div className="persona-view-container">
      <div className="persona-view-header">
        <div>
          <h2>Student Group Profiles</h2>
          <p>{baseStudentCount} students organized into {baseClusterCount} meaningful groups</p>
        </div>
        <div className="header-actions">
          <button className="button button-secondary" onClick={() => setShowChart(!showChart)}>
            {showChart ? 'Hide' : 'Show'} Visualization
          </button>
          <button className="button button-secondary" onClick={() => setShowDetails(!showDetails)}>
            {showDetails ? 'Hide' : 'Show'} Detailed View
          </button>
          <button className="button button-secondary" onClick={onBack}>
            {isDual ? 'Close' : 'Start Over'}
          </button>
        </div>
      </div>

      {/* Group Identities */}
      <div className="personas-section">
        <div className="personas-header">
          <div>
            <h3>AI-Generated Group Identities</h3>
            {isDual && (
              <p className="section-sub">
                Showing pipeline output for the currently selected option.
              </p>
            )}
          </div>
          {isDual ? (
            <SectionToggle active={idsOption} onChange={setIdsOption} />
          ) : (
            <button
              className={`button ${localPersonas ? 'button-secondary' : 'button-primary'}`}
              onClick={handleGeneratePersonas}
              disabled={generatingPersonas}
            >
              {generatingPersonas
                ? 'Generating...'
                : localPersonas
                ? 'Regenerate Personas'
                : 'Generate Group Identities'}
            </button>
          )}
        </div>

        {!isDual && personaError && (
          <div className="persona-error">
            <p>Error: {personaError}</p>
            <p className="error-hint">
              Make sure your OPENAI_API_KEY is configured in the backend environment.
            </p>
          </div>
        )}

        {idsPersonas && (
          <div className="personas-grid">
            {idsPersonas.map((persona) => {
              const stats = idsResult.cluster_statistics.find(
                (s) => s.cluster_id === persona.cluster_id
              )
              return (
                <div key={`${idsOption}-${persona.cluster_id}`} className="persona-card">
                  <div className="persona-card-header">
                    <h4>{persona.persona_name}</h4>
                    <span className="persona-count">{stats?.size || 0} students</span>
                  </div>
                  <p className="persona-description">{persona.description}</p>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Group Comparison */}
      <div className="comparison-section">
        <div className="section-header-row">
          <div>
            <h3>Group Comparison</h3>
            <p className="section-description">
              Compare the defining characteristics of each student group. All traits are scored on a scale of 1-12.
            </p>
          </div>
          {isDual && <SectionToggle active={cmpOption} onChange={setCmpOption} />}
        </div>

        <div className="comparison-table-container">
          <table className="comparison-table">
            <thead>
              <tr>
                <th className="trait-header">Characteristics</th>
                {cmpResult.cluster_statistics.map((stats) => (
                  <th key={stats.cluster_id} className="cluster-column">
                    <div className="cluster-header-content">
                      <span className="cluster-name">
                        {generateClusterName(cmpResult, stats, cmpPersonas)}
                      </span>
                      <span className="cluster-count">{stats.size} students</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="section-row">
                <td colSpan={cmpResult.n_clusters + 1} className="section-title">
                  Defining Traits &mdash; the traits where this cluster sits furthest from the class average
                </td>
              </tr>
              <tr>
                <td className="trait-label">
                  Key Strengths
                  <div className="trait-label-hint">Score (1&ndash;12) &middot; difference vs. class average</div>
                </td>
                {cmpResult.cluster_statistics.map((stats) => (
                  <td key={stats.cluster_id} className="defining-traits-cell">
                    <div className="defining-traits-list">
                      {(stats.defining_traits || []).map((trait, idx) => {
                        const sign = trait.deviation > 0 ? '+' : '\u2212'
                        const pct = Math.abs(trait.deviation_pct).toFixed(0)
                        return (
                          <div key={idx} className="defining-trait-item">
                            <span className="trait-badge">{trait.trait}</span>
                            <span className="trait-score">{trait.cluster_mean.toFixed(1)}</span>
                            <span className="trait-indicator">{sign}{pct}% vs. class avg</span>
                          </div>
                        )
                      })}
                    </div>
                  </td>
                ))}
              </tr>

              <tr className="section-row">
                <td colSpan={cmpResult.n_clusters + 1} className="section-title">
                  All Trait Scores (Group Averages)
                </td>
              </tr>
              {cmpResult.value_columns.map((trait) => (
                <tr key={trait} className="trait-row">
                  <td className="trait-label">{trait}</td>
                  {cmpResult.cluster_statistics.map((stats) => {
                    const traitStats = stats.value_statistics[trait]
                    const mean = traitStats?.mean || 0
                    const isDefining = (stats.defining_traits || []).some((t) => t.trait === trait)
                    return (
                      <td key={stats.cluster_id} className={`score-cell ${isDefining ? 'defining-score' : ''}`}>
                        <div className="score-display">
                          <span className="score-value">{mean.toFixed(1)}</span>
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visual Group Map */}
      {showChart && (
        <div className="chart-wrapper">
          {isDual && (
            <div className="chart-toggle-row">
              <SectionToggle active={mapOption} onChange={setMapOption} />
            </div>
          )}
          <ClusterChart key={`${isDual ? mapOption : 'single'}`} clusterResult={mapResult} />
        </div>
      )}

      {/* Detailed student list (single-option only, based on the anchor result) */}
      {showDetails && !isDual && (
        <>
          <div className="details-header">
            <h3>Student Group Members</h3>
            <p className="help-text">Drag and drop students between groups to adjust assignments</p>
          </div>

          <DragDropContext onDragEnd={onDragEnd}>
            <div className="clusters-grid">
              {Array.from({ length: baseClusterCount }, (_, i) => i).map((clusterId) => {
                const clusterItems = clusters[clusterId] || []
                const stats = baseResult.cluster_statistics.find((s) => s.cluster_id === clusterId)
                const displayName = stats ? generateClusterName(baseResult, stats, localPersonas) : `Group ${clusterId + 1}`

                return (
                  <div key={clusterId} className="cluster-card">
                    <div className="cluster-header">
                      <h3>{displayName}</h3>
                      <span className="cluster-size">{clusterItems.length} students</span>
                    </div>

                    <Droppable droppableId={clusterId.toString()}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`cluster-items ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
                        >
                          {clusterItems.map((item, index) => (
                            <Draggable
                              key={item.originalIndex}
                              draggableId={item.originalIndex.toString()}
                              index={index}
                            >
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`cluster-item ${snapshot.isDragging ? 'dragging' : ''}`}
                                >
                                  <div className="item-header">
                                    <span className="drag-handle">⋮⋮</span>
                                    {baseResult.demographic_columns.length > 0 && (
                                      <span className="item-name">{item[baseResult.demographic_columns[0]]}</span>
                                    )}
                                  </div>
                                  <div className="item-values">
                                    {baseResult.value_columns.slice(0, 3).map((col) => (
                                      <div key={col} className="item-value">
                                        <span className="value-label">{col}:</span>
                                        <span className="value-number">{item[col]}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                          {clusterItems.length === 0 && (
                            <div className="empty-cluster">Drop students here</div>
                          )}
                        </div>
                      )}
                    </Droppable>
                  </div>
                )
              })}
            </div>
          </DragDropContext>
        </>
      )}
    </div>
  )
}

export default ClusterPersonaView
