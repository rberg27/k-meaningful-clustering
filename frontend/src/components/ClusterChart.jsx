import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'
import './ClusterChart.css'

const CLUSTER_COLORS = [
  '#667eea', // Purple
  '#f093fb', // Pink
  '#4facfe', // Blue
  '#43e97b', // Green
  '#fa709a', // Red-Pink
  '#feca57', // Yellow
  '#48dbfb', // Cyan
  '#ff9ff3', // Magenta
  '#54a0ff', // Light Blue
  '#00d2d3', // Teal
]

function ClusterChart({ clusterResult }) {
  if (!clusterResult?.pca_projection) {
    return null
  }

  // Group data by cluster
  const clusterGroups = {}
  clusterResult.pca_projection.forEach(point => {
    if (!clusterGroups[point.cluster]) {
      clusterGroups[point.cluster] = []
    }
    clusterGroups[point.cluster].push(point)
  })

  const explainedVariance = clusterResult.pca_explained_variance || [0, 0]
  const variance1 = (explainedVariance[0] * 100).toFixed(1)
  const variance2 = (explainedVariance[1] * 100).toFixed(1)

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="custom-tooltip">
          <p className="tooltip-cluster">Cluster {data.cluster + 1}</p>
          <p className="tooltip-coords">
            PC1: {data.x.toFixed(2)}<br />
            PC2: {data.y.toFixed(2)}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="cluster-chart-container">
      <h3>Visual Group Map</h3>
      <p className="chart-description">
        This map shows how students are distributed across groups. Each dot is a student, and colors show group membership.
        Students closer together on the map have more similar characteristics.
      </p>

      <ResponsiveContainer width="100%" height={500}>
        <ScatterChart margin={{ top: 20, right: 80, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            type="number"
            dataKey="x"
            name="Dimension 1"
            label={{ value: `Primary Dimension (${variance1}% of variation)`, position: 'insideBottom', offset: -10 }}
            stroke="#666"
          />
          <YAxis
            type="number"
            dataKey="y"
            name="Dimension 2"
            label={{ value: `Secondary Dimension (${variance2}% of variation)`, angle: -90, position: 'insideLeft' }}
            stroke="#666"
          />
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
          <Legend
            verticalAlign="top"
            height={36}
            formatter={(value, entry) => {
              const clusterId = typeof value === 'number' ? value : parseInt(value)
              return `Cluster ${clusterId + 1}`
            }}
          />

          {Object.entries(clusterGroups).map(([clusterId, points]) => (
            <Scatter
              key={clusterId}
              name={parseInt(clusterId)}
              data={points}
              fill={CLUSTER_COLORS[parseInt(clusterId) % CLUSTER_COLORS.length]}
            >
              {points.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={CLUSTER_COLORS[parseInt(clusterId) % CLUSTER_COLORS.length]}
                  fillOpacity={0.7}
                />
              ))}
            </Scatter>
          ))}
        </ScatterChart>
      </ResponsiveContainer>

      <div className="chart-legend-info">
        <h4>How to Read This Map</h4>
        <ul>
          <li><strong>Each dot</strong> represents one student</li>
          <li><strong>Colors</strong> show which group each student belongs to</li>
          <li><strong>Proximity</strong> indicates similarity - students near each other have similar traits</li>
          <li><strong>Clusters</strong> that are spread apart have more distinct group identities</li>
          <li><strong>The map</strong> uses mathematical projection to show {clusterResult.value_columns.length} traits in 2D space (captures {((explainedVariance[0] + explainedVariance[1]) * 100).toFixed(0)}% of the variation)</li>
        </ul>
      </div>
    </div>
  )
}

export default ClusterChart
