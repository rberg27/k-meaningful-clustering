import { useState } from 'react'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import ClusterChart from './ClusterChart'
import './ClusterView.css'

function ClusterView({ clusterResult, onBack, onDataUpdate }) {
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

  const [selectedCluster, setSelectedCluster] = useState(null)
  const [showStats, setShowStats] = useState(true)
  const [showSummary, setShowSummary] = useState(true)
  const [showChart, setShowChart] = useState(true)
  const [expandedItems, setExpandedItems] = useState(new Set())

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

  const toggleItemExpansion = (itemIndex) => {
    const newExpanded = new Set(expandedItems)
    if (newExpanded.has(itemIndex)) {
      newExpanded.delete(itemIndex)
    } else {
      newExpanded.add(itemIndex)
    }
    setExpandedItems(newExpanded)
  }

  const calculateFuzzyMemberships = (distances) => {
    if (!distances || distances.length === 0) return []

    // Use inverse distance weighting
    // Add small epsilon to avoid division by zero
    const epsilon = 1e-10
    const inverseDistances = distances.map(d => 1 / (d + epsilon))
    const totalInverse = inverseDistances.reduce((sum, inv) => sum + inv, 0)

    // Calculate percentages
    const memberships = inverseDistances.map((inv, idx) => ({
      clusterId: idx,
      percentage: (inv / totalInverse) * 100
    }))

    // Sort by percentage descending
    return memberships.sort((a, b) => b.percentage - a.percentage)
  }

  const renderStatistics = (stats) => {
    if (!stats) return null

    return (
      <div className="stats-panel">
        <h4>Value Statistics</h4>
        <div className="stats-grid">
          {Object.entries(stats.value_statistics).map(([key, values]) => (
            <div key={key} className="stat-item">
              <div className="stat-label">{key}</div>
              <div className="stat-values">
                <span>Mean: {values.mean?.toFixed(2) || 'N/A'}</span>
                <span>Range: {values.min?.toFixed(2) || 'N/A'} - {values.max?.toFixed(2) || 'N/A'}</span>
              </div>
            </div>
          ))}
        </div>

        <h4>Demographics</h4>
        <div className="demographics-grid">
          {Object.entries(stats.demographics).map(([key, values]) => (
            <div key={key} className="demographic-item">
              <div className="demographic-label">{key}</div>
              <div className="demographic-values">
                {Object.entries(values).slice(0, 5).map(([val, count]) => (
                  <div key={val} className="demographic-value">
                    <span>{val}:</span>
                    <span className="count">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderClusterSummary = () => {
    return (
      <div className="cluster-summary-section">
        <h3>Cluster Summary</h3>
        <div className="summary-table-container">
          <table className="cluster-summary-table">
            <thead>
              <tr>
                <th>Cluster</th>
                <th>Size</th>
                <th>Centroid Vector</th>
                <th>Top Demographics</th>
              </tr>
            </thead>
            <tbody>
              {clusterResult.cluster_statistics.map((stats) => {
                const clusterItems = clusters[stats.cluster_id] || []

                // Format centroid
                const centroidStr = stats.centroid
                  .map(val => val.toFixed(2))
                  .join(', ')

                // Get top demographics from each category
                const topDemographics = {}
                Object.entries(stats.demographics).forEach(([key, values]) => {
                  const sorted = Object.entries(values).sort((a, b) => b[1] - a[1])
                  topDemographics[key] = sorted[0] // Get the most common value
                })

                return (
                  <tr key={stats.cluster_id}>
                    <td>
                      <strong>Cluster {stats.cluster_id + 1}</strong>
                    </td>
                    <td>
                      <span className="cluster-size-badge">{stats.size} people</span>
                    </td>
                    <td>
                      <code className="centroid-vector">[{centroidStr}]</code>
                    </td>
                    <td>
                      <div className="demographics-summary">
                        {Object.entries(topDemographics).slice(0, 3).map(([key, [value, count]]) => (
                          <div key={key} className="demo-chip">
                            <span className="demo-key">{key}:</span>
                            <span className="demo-value">{value} ({count})</span>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Detailed Demographics Table */}
        <h3 style={{ marginTop: '2rem' }}>Demographics Breakdown by Cluster</h3>
        <div className="demographics-breakdown">
          {Object.keys(clusterResult.cluster_statistics[0]?.demographics || {}).map(demoKey => {
            // Special handling for Name - show fuzzy membership percentages
            const isNameColumn = demoKey.toLowerCase().includes('name')

            return (
              <div key={demoKey} className="demo-category">
                <h4>{demoKey} {isNameColumn && <span className="fuzzy-indicator">(Fuzzy Membership %)</span>}</h4>
                <table className="demographics-table">
                  <thead>
                    <tr>
                      <th>{demoKey}</th>
                      {clusterResult.cluster_statistics.map(stats => (
                        <th key={stats.cluster_id}>Cluster {stats.cluster_id + 1}</th>
                      ))}
                      {!isNameColumn && <th>Total</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      if (isNameColumn) {
                        // For names, show fuzzy membership percentages
                        return clusterResult.clustered_data.map((person, idx) => {
                          const fuzzyMemberships = calculateFuzzyMemberships(person.distances_to_centroids)
                          const membershipMap = {}
                          fuzzyMemberships.forEach(m => {
                            membershipMap[m.clusterId] = m.percentage
                          })

                          return (
                            <tr key={idx}>
                              <td><strong>{person[demoKey]}</strong></td>
                              {clusterResult.cluster_statistics.map(stats => {
                                const percentage = membershipMap[stats.cluster_id] || 0
                                const isAssignedCluster = person.cluster === stats.cluster_id
                                return (
                                  <td key={stats.cluster_id} className={isAssignedCluster ? 'primary-cluster' : ''}>
                                    <span className="fuzzy-percentage">{percentage.toFixed(1)}%</span>
                                  </td>
                                )
                              })}
                            </tr>
                          )
                        })
                      } else {
                        // For other demographics, show counts as before
                        const allValues = new Set()
                        clusterResult.cluster_statistics.forEach(stats => {
                          Object.keys(stats.demographics[demoKey] || {}).forEach(val => allValues.add(val))
                        })

                        return Array.from(allValues).sort().map(value => {
                          const total = clusterResult.cluster_statistics.reduce((sum, stats) => {
                            return sum + (stats.demographics[demoKey]?.[value] || 0)
                          }, 0)

                          return (
                            <tr key={value}>
                              <td><strong>{value}</strong></td>
                              {clusterResult.cluster_statistics.map(stats => (
                                <td key={stats.cluster_id}>
                                  {stats.demographics[demoKey]?.[value] || 0}
                                </td>
                              ))}
                              <td><strong>{total}</strong></td>
                            </tr>
                          )
                        })
                      }
                    })()}
                  </tbody>
                </table>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="cluster-view-container">
      <div className="cluster-view-header">
        <div>
          <h2>Cluster Analysis</h2>
          <p>{clusterResult.clustered_data.length} individuals in {clusterResult.n_clusters} clusters</p>
        </div>
        <div className="header-actions">
          <button
            className="button button-secondary"
            onClick={() => setShowChart(!showChart)}
          >
            {showChart ? 'Hide' : 'Show'} Chart
          </button>
          <button
            className="button button-secondary"
            onClick={() => setShowSummary(!showSummary)}
          >
            {showSummary ? 'Hide' : 'Show'} Summary
          </button>
          <button
            className="button button-secondary"
            onClick={() => setShowStats(!showStats)}
          >
            {showStats ? 'Hide' : 'Show'} Statistics
          </button>
          <button
            className="button button-secondary"
            onClick={onBack}
          >
            Start Over
          </button>
        </div>
      </div>

      {showChart && <ClusterChart clusterResult={clusterResult} />}

      {showSummary && renderClusterSummary()}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="clusters-grid">
          {Array.from({ length: clusterResult.n_clusters }, (_, i) => i).map(clusterId => {
            const clusterItems = clusters[clusterId] || []
            const stats = getClusterStats(clusterId)

            return (
              <div key={clusterId} className="cluster-card">
                <div className="cluster-header">
                  <h3>Cluster {clusterId + 1}</h3>
                  <span className="cluster-size">{clusterItems.length} members</span>
                </div>

                {showStats && renderStatistics(stats)}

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
                          {(provided, snapshot) => {
                            const fuzzyMemberships = calculateFuzzyMemberships(item.distances_to_centroids)
                            const isExpanded = expandedItems.has(item.originalIndex)

                            return (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`cluster-item ${snapshot.isDragging ? 'dragging' : ''}`}
                              >
                                <div className="item-header">
                                  <span className="drag-handle">⋮⋮</span>
                                  <span className="item-index">#{item.originalIndex + 1}</span>
                                  {fuzzyMemberships.length > 0 && (
                                    <button
                                      className="membership-toggle"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        toggleItemExpansion(item.originalIndex)
                                      }}
                                      title="Show cluster memberships"
                                    >
                                      {isExpanded ? '▼' : '▶'} {fuzzyMemberships[0].percentage.toFixed(0)}%
                                    </button>
                                  )}
                                </div>

                                {isExpanded && fuzzyMemberships.length > 0 && (
                                  <div className="fuzzy-memberships">
                                    <div className="membership-title">Cluster Match Percentages:</div>
                                    {fuzzyMemberships.map(membership => (
                                      <div key={membership.clusterId} className="membership-row">
                                        <span className="membership-label">Cluster {membership.clusterId + 1}</span>
                                        <div className="membership-bar-container">
                                          <div
                                            className="membership-bar"
                                            style={{
                                              width: `${membership.percentage}%`,
                                              backgroundColor: membership.clusterId === item.cluster
                                                ? '#667eea'
                                                : '#ddd'
                                            }}
                                          />
                                          <span className="membership-percentage">
                                            {membership.percentage.toFixed(1)}%
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <div className="item-values">
                                  {clusterResult.value_columns.slice(0, 3).map(col => (
                                    <div key={col} className="item-value">
                                      <span className="value-label">{col}:</span>
                                      <span className="value-number">{item[col]}</span>
                                    </div>
                                  ))}
                                </div>
                                {clusterResult.demographic_columns.length > 0 && (
                                  <div className="item-demographics">
                                    {clusterResult.demographic_columns.slice(0, 2).map(col => (
                                      <div key={col} className="item-demographic">
                                        {item[col]}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )
                          }}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {clusterItems.length === 0 && (
                        <div className="empty-cluster">
                          Drop items here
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

      <div className="help-text">
        Drag and drop individuals between clusters to reorganize them
      </div>
    </div>
  )
}

export default ClusterView
