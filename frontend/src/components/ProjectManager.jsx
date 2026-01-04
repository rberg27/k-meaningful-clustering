import { useState } from 'react'
import axios from 'axios'
import './ProjectManager.css'

const API_URL = import.meta.env.VITE_API_URL || '/api'

function ProjectManager({ clusterResult, onProjectLoaded, onReset }) {
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showLoadModal, setShowLoadModal] = useState(false)
  const [passcode, setPasscode] = useState('')
  const [generatedPasscode, setGeneratedPasscode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const handleSaveProject = async () => {
    if (!clusterResult) return

    setLoading(true)
    setError(null)

    try {
      const response = await axios.post(`${API_URL}/save-project`, {
        project_data: clusterResult
      })

      if (response.data.success) {
        setGeneratedPasscode(response.data.passcode)
        setSuccess('Project saved successfully!')

        // Download JSON file
        const blob = new Blob([JSON.stringify(response.data.download_data, null, 2)], {
          type: 'application/json'
        })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `cluster-project-${new Date().getTime()}.json`
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save project')
    } finally {
      setLoading(false)
    }
  }

  const handleLoadWithPasscode = async () => {
    if (!passcode) {
      setError('Please enter a passcode')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await axios.post(`${API_URL}/load-project`, {
        passcode: passcode
      })

      if (response.data.success) {
        onProjectLoaded(response.data.project_data)
        setShowLoadModal(false)
        setPasscode('')
        setSuccess('Project loaded successfully!')
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load project')
    } finally {
      setLoading(false)
    }
  }

  const handleUploadFile = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await axios.post(`${API_URL}/upload-project-file`, formData)

      if (response.data.success) {
        onProjectLoaded(response.data.project_data)
        setShowLoadModal(false)
        setSuccess('Project loaded from file!')
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load project file')
    } finally {
      setLoading(false)
    }
  }

  const copyPasscode = () => {
    navigator.clipboard.writeText(generatedPasscode)
    setSuccess('Passcode copied to clipboard!')
    setTimeout(() => setSuccess(null), 2000)
  }

  return (
    <div className="project-manager">
      <div className="project-actions">
        {clusterResult && (
          <button
            className="button button-primary"
            onClick={() => setShowSaveModal(true)}
          >
            Save Project
          </button>
        )}
        <button
          className="button button-secondary"
          onClick={() => setShowLoadModal(true)}
        >
          Load Project
        </button>
      </div>

      {success && (
        <div className="success-message">{success}</div>
      )}

      {showSaveModal && (
        <div className="modal-overlay" onClick={() => setShowSaveModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Save Project</h3>
              <button className="close-btn" onClick={() => setShowSaveModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              {!generatedPasscode ? (
                <>
                  <p>Your project will be saved and a passcode will be generated for future access.</p>
                  <p>You'll also download a JSON file as backup.</p>

                  {error && <div className="error-message">{error}</div>}

                  <button
                    className="button button-primary"
                    onClick={handleSaveProject}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save & Download'}
                  </button>
                </>
              ) : (
                <div className="passcode-display">
                  <p>Your project has been saved!</p>
                  <div className="passcode-box">
                    <code>{generatedPasscode}</code>
                    <button className="copy-btn" onClick={copyPasscode}>
                      Copy
                    </button>
                  </div>
                  <p className="passcode-warning">
                    Save this passcode! You'll need it to load your project later.
                  </p>
                  <p className="passcode-info">
                    A backup JSON file has been downloaded to your computer.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showLoadModal && (
        <div className="modal-overlay" onClick={() => setShowLoadModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Load Project</h3>
              <button className="close-btn" onClick={() => setShowLoadModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="load-options">
                <div className="load-option">
                  <h4>Load with Passcode</h4>
                  <div className="form-group">
                    <input
                      type="text"
                      className="input"
                      placeholder="Enter your passcode"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                    />
                  </div>
                  <button
                    className="button button-primary"
                    onClick={handleLoadWithPasscode}
                    disabled={loading || !passcode}
                  >
                    {loading ? 'Loading...' : 'Load Project'}
                  </button>
                </div>

                <div className="divider">OR</div>

                <div className="load-option">
                  <h4>Upload JSON File</h4>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleUploadFile}
                    id="project-file-input"
                    className="file-input"
                  />
                  <label htmlFor="project-file-input" className="button button-secondary">
                    Choose File
                  </label>
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProjectManager
