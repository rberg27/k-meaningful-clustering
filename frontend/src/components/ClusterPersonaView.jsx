import { useState } from 'react'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import ClusterChart from './ClusterChart'
import './ClusterPersonaView.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function ClusterPersonaView({ clusterResult, onBack, onDataUpdate }) {
  const [clusters, setClusters] = useState(() => {
    // Organize data by cluster
    const clusterMap = {}
    clusterResult.clustered_data.forEach((item, index) => {
      const clusterId = item.cluster
      if (!clusterMap[clusterId]) {
        clusterMap[clusterId] = []
      }
      clusterMap[clusterId].push({ ...item, originalIndex: index })
    })
    return clusterMap
  })

  const [showDetails, setShowDetails] = useState(false)
  const [showChart, setShowChart] = useState(true)
  const [personas, setPersonas] = useState(null)
  const [generatingPersonas, setGeneratingPersonas] = useState(false)
  const [personaError, setPersonaError] = useState(null)

  const onDragEnd = (result) => {
    if (!result.destination) return

    const sourceCluster = parseInt(result.source.droppableId)
    const destCluster = parseInt(result.destination.droppableId)

    if (sourceCluster === destCluster) return

    const newClusters = { ...clusters }
    const [movedItem] = newClusters[sourceCluster].splice(result.source.index, 1)
    movedItem.cluster = destCluster

    if (!newClusters[destCluster]) {
      newClusters[destCluster] = []
    }
    newClusters[destCluster].splice(result.destination.index, 0, movedItem)

    setClusters(newClusters)

    // Update parent component
    const updatedData = Object.values(newClusters).flat()
    onDataUpdate({
      ...clusterResult,
      clustered_data: updatedData
    })
  }

  const getClusterStats = (clusterId) => {
    return clusterResult.cluster_statistics.find(s => s.cluster_id === clusterId)
  }

  const generateClusterName = (stats) => {
    // If we have a generated persona, use that
    if (personas) {
      const persona = personas.find(p => p.cluster_id === stats.cluster_id)
      if (persona) {
        return persona.persona_name
      }
    }

    // Otherwise use defining traits
    if (!stats.defining_traits || stats.defining_traits.length === 0) {
      return `Group ${stats.cluster_id + 1}`
    }

    // Use the top defining trait for the name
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
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cluster_statistics: clusterResult.cluster_statistics,
          value_columns: clusterResult.value_columns
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to generate personas')
      }

      const data = await response.json()
      setPersonas(data.personas)
    } catch (error) {
      console.error('Error generating personas:', error)
      setPersonaError(error.message)
    } finally {
      setGeneratingPersonas(false)
    }
  }

  return (
    <div className="persona-view-container">
      <div className="persona-view-header">
        <div>
          <h2>Student Group Profiles</h2>
          <p>{clusterResult.clustered_data.length} students organized into {clusterResult.n_clusters} meaningful groups</p>
        </div>
        <div className="header-actions">
          <button
            className="button button-secondary"
            onClick={() => setShowChart(!showChart)}
          >
            {showChart ? 'Hide' : 'Show'} Visualization
          </button>
          <button
            className="button button-secondary"
            onClick={() => setShowDetails(!showDetails)}
          >
            {showDetails ? 'Hide' : 'Show'} Detailed View
          </button>
          <button
            className="button button-secondary"
            onClick={onBack}
          >
            Start Over
          </button>
        </div>
      </div>

      {/* AI-Generated Personas Section */}
      <div className="personas-section">
        <div className="personas-header">
          <h3>AI-Generated Group Identities</h3>
          <button
            className={`button ${personas ? 'button-secondary' : 'button-primary'}`}
            onClick={handleGeneratePersonas}
            disabled={generatingPersonas}
          >
            {generatingPersonas ? 'Generating...' : personas ? 'Regenerate Personas' : 'Generate Group Identities'}
          </button>
        </div>

        {personaError && (
          <div className="persona-error">
            <p>Error: {personaError}</p>
            <p className="error-hint">Make sure your OPENAI_API_KEY is configured in the backend environment.</p>
          </div>
        )}

        {personas && (
          <div className="personas-grid">
            {personas.map((persona) => {
              const stats = clusterResult.cluster_statistics.find(s => s.cluster_id === persona.cluster_id)
              return (
                <div key={persona.cluster_id} className="persona-card">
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

      {/* Side-by-side comparison table */}
      <div className="comparison-section">
        <h3>Group Comparison</h3>
        <p className="section-description">
          Compare the defining characteristics of each student group. All traits are scored on a scale of 1-12.
          These traits help students understand and connect with their group identity.
        </p>

        <div className="comparison-table-container">
          <table className="comparison-table">
            <thead>
              <tr>
                <th className="trait-header">Characteristics</th>
                {clusterResult.cluster_statistics.map(stats => (
                  <th key={stats.cluster_id} className="cluster-column">
                    <div className="cluster-header-content">
                      <span className="cluster-name">{generateClusterName(stats)}</span>
                      <span className="cluster-count">{stats.size} students</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Defining Traits Section */}
              <tr className="section-row">
                <td colSpan={clusterResult.n_clusters + 1} className="section-title">
                  ✨ Defining Traits (What makes each group unique)
                </td>
              </tr>
              <tr>
                <td className="trait-label">Key Strengths</td>
                {clusterResult.cluster_statistics.map(stats => (
                  <td key={stats.cluster_id} className="defining-traits-cell">
                    <div className="defining-traits-list">
                      {(stats.defining_traits || []).map((trait, idx) => (
                        <div key={idx} className="defining-trait-item">
                          <span className="trait-badge">
                            {trait.trait}
                          </span>
                          <span className="trait-score">
                            {trait.cluster_mean.toFixed(1)}
                          </span>
                          <span className="trait-indicator">
                            {trait.deviation > 0 ? '↑' : '↓'}
                            {Math.abs(trait.deviation_pct).toFixed(0)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              {/* All Traits Average Scores */}
              <tr className="section-row">
                <td colSpan={clusterResult.n_clusters + 1} className="section-title">
                  📊 All Trait Scores (Group Averages)
                </td>
              </tr>
              {clusterResult.value_columns.map(trait => (
                <tr key={trait} className="trait-row">
                  <td className="trait-label">{trait}</td>
                  {clusterResult.cluster_statistics.map(stats => {
                    const traitStats = stats.value_statistics[trait]
                    const mean = traitStats?.mean || 0
                    const isDefining = (stats.defining_traits || []).some(t => t.trait === trait)

                    return (
                      <td key={stats.cluster_id} className={`score-cell ${isDefining ? 'defining-score' : ''}`}>
                        <div className="score-display">
                          <span className="score-value">{mean.toFixed(1)}</span>
                          <div className="score-bar-bg">
                            <div
                              className="score-bar"
                              style={{ width: `${(mean / 12) * 100}%` }}
                            />
                          </div>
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

      {/* Cluster Visualization */}
      {showChart && <ClusterChart clusterResult={clusterResult} />}

      {/* Detailed student list (collapsible) */}
      {showDetails && (
        <>
          <div className="details-header">
            <h3>Student Group Members</h3>
            <p className="help-text">Drag and drop students between groups to adjust assignments</p>
          </div>

          <DragDropContext onDragEnd={onDragEnd}>
            <div className="clusters-grid">
              {Array.from({ length: clusterResult.n_clusters }, (_, i) => i).map(clusterId => {
                const clusterItems = clusters[clusterId] || []
                const stats = getClusterStats(clusterId)

                return (
                  <div key={clusterId} className="cluster-card">
                    <div className="cluster-header">
                      <h3>{generateClusterName(stats)}</h3>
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
                                    {clusterResult.demographic_columns.length > 0 && (
                                      <span className="item-name">{item[clusterResult.demographic_columns[0]]}</span>
                                    )}
                                  </div>
                                  <div className="item-values">
                                    {clusterResult.value_columns.slice(0, 3).map(col => (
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
                            <div className="empty-cluster">
                              Drop students here
                            </div>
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
