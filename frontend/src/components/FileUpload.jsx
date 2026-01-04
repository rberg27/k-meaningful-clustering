import { useState } from 'react'
import axios from 'axios'
import './FileUpload.css'

const API_URL = import.meta.env.VITE_API_URL || '/api'

function FileUpload({ onDataUploaded }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0])
    }
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      if (response.data.success) {
        onDataUploaded(response.data)
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload file')
    } finally {
      setUploading(false)
    }
  }

  const handleLoadTestData = async () => {
    setUploading(true)
    setError(null)

    try {
      // Fetch the test Excel file from public directory
      const response = await fetch('/test_clustering_data.xlsx')
      const blob = await response.blob()
      const testFile = new File([blob], 'test_clustering_data.xlsx', {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })

      // Upload the test file to the backend
      const formData = new FormData()
      formData.append('file', testFile)

      const uploadResponse = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      if (uploadResponse.data.success) {
        setFile(testFile)
        onDataUploaded(uploadResponse.data)
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load test data')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="card file-upload-container">
      <h2>Upload Your Data</h2>
      <p className="upload-description">
        Upload an Excel file (.xlsx or .xls) containing your data with numerical values and demographics
      </p>

      <div
        className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          id="file-input"
          className="file-input"
        />
        <label htmlFor="file-input" className="upload-label">
          {file ? (
            <>
              <div className="file-icon">📄</div>
              <div className="file-name">{file.name}</div>
              <div className="file-size">
                {(file.size / 1024).toFixed(2)} KB
              </div>
            </>
          ) : (
            <>
              <div className="upload-icon">📊</div>
              <div className="upload-text">
                <strong>Click to upload</strong> or drag and drop
              </div>
              <div className="upload-hint">Excel files only (.xlsx, .xls)</div>
            </>
          )}
        </label>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      <div className="button-group">
        <button
          className="button button-secondary"
          onClick={handleLoadTestData}
          disabled={uploading}
          style={{ marginRight: '10px' }}
        >
          {uploading ? 'Loading...' : '📊 Load Test Spreadsheet'}
        </button>
        <button
          className="button button-primary"
          onClick={handleUpload}
          disabled={!file || uploading}
        >
          {uploading ? 'Uploading...' : 'Upload and Continue'}
        </button>
      </div>

      <div className="info-section">
        <h3>Expected File Format</h3>
        <ul>
          <li>First row should contain column headers</li>
          <li>Numerical columns will be used for clustering (e.g., Prestige, Ingenuity, Independence)</li>
          <li>Text columns will be treated as demographics (e.g., Race, Nationality, Previous Job)</li>
          <li>Each row represents one individual</li>
        </ul>
      </div>
    </div>
  )
}

export default FileUpload
