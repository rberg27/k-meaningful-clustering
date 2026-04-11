import { useState } from 'react'
import FileUpload from './components/FileUpload'
import ClusterConfig from './components/ClusterConfig'
import ClusterPersonaView from './components/ClusterPersonaView'
import ProjectManager from './components/ProjectManager'
import LandingPage from './landing/LandingPage'
import './App.css'

function App() {
  const [view, setView] = useState('landing') // landing | tool
  const [uploadedData, setUploadedData] = useState(null)
  const [clusterResult, setClusterResult] = useState(null)
  const [currentStep, setCurrentStep] = useState('upload') // upload | configure | view

  const handleEnterTool = () => {
    setView('tool')
    setCurrentStep('upload')
    window.scrollTo(0, 0)
  }

  const handleBackToLanding = () => {
    setView('landing')
    setUploadedData(null)
    setClusterResult(null)
    setCurrentStep('upload')
    window.scrollTo(0, 0)
  }

  const handleDataUploaded = (data) => {
    setUploadedData(data)
    setCurrentStep('configure')
  }

  const handleClusteringComplete = (result) => {
    setClusterResult(result)
    setCurrentStep('view')
  }

  const handleReset = () => {
    setUploadedData(null)
    setClusterResult(null)
    setCurrentStep('upload')
  }

  const handleProjectLoaded = (projectData) => {
    if (projectData.clustered_data) {
      setClusterResult(projectData)
      setCurrentStep('view')
    }
  }

  if (view === 'landing') {
    return <LandingPage onEnterTool={handleEnterTool} />
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Student Group Finder</h1>
        <p>Create meaningful student groups based on shared characteristics and strengths</p>
        <button
          className="button button-secondary"
          onClick={handleBackToLanding}
          style={{ marginTop: '1rem' }}
        >
          &larr; Back to overview
        </button>
      </header>

      <div className="app-container">
        <ProjectManager
          clusterResult={clusterResult}
          onProjectLoaded={handleProjectLoaded}
          onReset={handleReset}
        />

        {currentStep === 'upload' && (
          <FileUpload onDataUploaded={handleDataUploaded} />
        )}

        {currentStep === 'configure' && uploadedData && (
          <ClusterConfig
            uploadedData={uploadedData}
            onClusteringComplete={handleClusteringComplete}
            onBack={handleReset}
          />
        )}

        {currentStep === 'view' && clusterResult && (
          <ClusterPersonaView
            clusterResult={clusterResult}
            onBack={handleReset}
            onDataUpdate={setClusterResult}
          />
        )}
      </div>
    </div>
  )
}

export default App
