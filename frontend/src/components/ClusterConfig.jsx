import { useState } from 'react'
import axios from 'axios'
import './ClusterConfig.css'

const API_URL = import.meta.env.VITE_API_URL || '/api'

function ClusterConfig({ uploadedData, onClusteringComplete, onBack }) {
  const [nClusters, setNClusters] = useState(4)
  const [valueColumns, setValueColumns] = useState(uploadedData.numeric_columns || [])
  const [demographicColumns, setDemographicColumns] = useState(uploadedData.demographic_columns || [])
  const [clustering, setClustering] = useState(false)
  const [error, setError] = useState(null)

  const toggleValueColumn = (col) => {
    setValueColumns(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    )
  }

  const toggleDemographicColumn = (col) => {
    setDemographicColumns(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    )
  }

  const handleCluster = async () => {
    if (valueColumns.length === 0) {
      setError('Please select at least one value column for clustering')
      return
    }

    setClustering(true)
    setError(null)

    try {
      const response = await axios.post(`${API_URL}/cluster`, {
        data: uploadedData.data,
        n_clusters: nClusters,
        value_columns: valueColumns,
        demographic_columns: demographicColumns
      })

      if (response.data.success) {
        onClusteringComplete(response.data)
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to perform clustering')
    } finally {
      setClustering(false)
    }
  }

  return (
    <div className="card cluster-config-container">
      <h2>Configure Clustering</h2>
      <p className="config-description">
        Select the columns to use for clustering and choose the number of clusters
      </p>

      <div className="data-summary">
        <div className="summary-item">
          <strong>Total Records:</strong> {uploadedData.row_count}
        </div>
        <div className="summary-item">
          <strong>Total Columns:</strong> {uploadedData.columns.length}
        </div>
      </div>

      <div className="form-group">
        <label>Number of Clusters (3-10)</label>
        <div className="slider-container">
          <input
            type="range"
            min="3"
            max="10"
            value={nClusters}
            onChange={(e) => setNClusters(parseInt(e.target.value))}
            className="slider"
          />
          <div className="slider-value">{nClusters}</div>
        </div>
      </div>

      <div className="columns-section">
        <div className="column-group">
          <h3>Value Columns (for clustering)</h3>
          <p className="column-description">Select numerical columns to base clustering on</p>
          <div className="column-list">
            {uploadedData.numeric_columns.map(col => (
              <label key={col} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={valueColumns.includes(col)}
                  onChange={() => toggleValueColumn(col)}
                />
                <span>{col}</span>
              </label>
            ))}
            {uploadedData.numeric_columns.length === 0 && (
              <p className="no-columns">No numeric columns found</p>
            )}
          </div>
        </div>

        <div className="column-group">
          <h3>Demographic Columns (for summary)</h3>
          <p className="column-description">Select columns to include in demographic summaries</p>
          <div className="column-list">
            {uploadedData.demographic_columns.map(col => (
              <label key={col} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={demographicColumns.includes(col)}
                  onChange={() => toggleDemographicColumn(col)}
                />
                <span>{col}</span>
              </label>
            ))}
            {uploadedData.demographic_columns.length === 0 && (
              <p className="no-columns">No demographic columns found</p>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      <div className="button-group">
        <button
          className="button button-secondary"
          onClick={onBack}
          disabled={clustering}
        >
          Back
        </button>
        <button
          className="button button-primary"
          onClick={handleCluster}
          disabled={clustering || valueColumns.length === 0}
        >
          {clustering ? 'Clustering...' : 'Perform Clustering'}
        </button>
      </div>
    </div>
  )
}

export default ClusterConfig
