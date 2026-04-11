from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import io
import json
import secrets
import hashlib
from datetime import datetime
import os
from openai import OpenAI

app = FastAPI(title="K-Meaningful Clustering API")

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure this for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for projects (will be replaced with DB eventually)
# For cold starts on Railway free tier, this will reset, but users can download/upload
projects_store: Dict[str, Dict] = {}

# Initialize OpenAI client
openai_client = None
if os.getenv("OPENAI_API_KEY"):
    openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


class ClusterRequest(BaseModel):
    data: List[Dict[str, Any]]
    n_clusters: int
    value_columns: List[str]
    demographic_columns: List[str]


class MoveIndividualRequest(BaseModel):
    project_id: str
    individual_index: int
    from_cluster: int
    to_cluster: int


class SaveProjectRequest(BaseModel):
    project_data: Dict[str, Any]
    passcode: Optional[str] = None


class LoadProjectRequest(BaseModel):
    passcode: str


class GeneratePersonasRequest(BaseModel):
    cluster_statistics: List[Dict[str, Any]]
    value_columns: List[str]


def generate_passcode() -> str:
    """Generate a memorable 6-word passcode"""
    # Simple word list for demo - in production, use a proper word list
    words = [
        "alpha", "bravo", "charlie", "delta", "echo", "foxtrot",
        "golf", "hotel", "india", "juliet", "kilo", "lima",
        "mike", "november", "oscar", "papa", "quebec", "romeo",
        "sierra", "tango", "uniform", "victor", "whiskey", "xray",
        "yankee", "zulu"
    ]
    return "-".join(secrets.choice(words) for _ in range(4))


def hash_passcode(passcode: str) -> str:
    """Hash passcode for storage"""
    return hashlib.sha256(passcode.encode()).hexdigest()


@app.get("/")
async def root():
    return {"message": "K-Meaningful Clustering API", "status": "running"}


@app.get("/health")
async def health():
    """Health check endpoint for Railway"""
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


@app.post("/upload")
async def upload_excel(file: UploadFile = File(...)):
    """Upload and parse Excel file"""
    try:
        if not file.filename.endswith(('.xlsx', '.xls')):
            raise HTTPException(status_code=400, detail="File must be Excel format (.xlsx or .xls)")

        contents = await file.read()
        engine = 'openpyxl' if file.filename.endswith('.xlsx') else 'xlrd'
        df = pd.read_excel(io.BytesIO(contents), engine=engine)

        # Analyze columns to suggest which are values vs demographics
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        non_numeric_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()

        # Convert DataFrame to list of dicts for JSON response
        data = df.to_dict('records')

        return {
            "success": True,
            "data": data,
            "columns": df.columns.tolist(),
            "numeric_columns": numeric_cols,
            "demographic_columns": non_numeric_cols,
            "row_count": len(df)
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")


@app.post("/cluster")
async def perform_clustering(request: ClusterRequest):
    """Perform K-means clustering on the data"""
    try:
        df = pd.DataFrame(request.data)

        # Validate columns exist
        missing_value_cols = set(request.value_columns) - set(df.columns)
        if missing_value_cols:
            raise HTTPException(
                status_code=400,
                detail=f"Value columns not found in data: {missing_value_cols}"
            )

        # Extract value columns for clustering
        X = df[request.value_columns].copy()

        # Handle missing values
        X = X.fillna(X.mean())

        # Standardize features
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        # Perform K-means clustering
        kmeans = KMeans(
            n_clusters=request.n_clusters,
            random_state=42,
            n_init=10
        )
        clusters = kmeans.fit_predict(X_scaled)

        # Add cluster assignments to dataframe
        df['cluster'] = clusters

        # Calculate overall trait averages for comparison
        overall_means = {}
        for col in request.value_columns:
            overall_means[col] = float(df[col].mean())

        # Calculate cluster statistics and defining traits
        cluster_stats = []
        for i in range(request.n_clusters):
            cluster_data = df[df['cluster'] == i]

            # Value statistics
            value_stats = {}
            trait_deviations = []  # Track how much each trait stands out

            for col in request.value_columns:
                mean_val = float(cluster_data[col].mean())
                std_val = float(cluster_data[col].std())
                min_val = float(cluster_data[col].min())
                max_val = float(cluster_data[col].max())

                # Replace NaN and inf with None for JSON serialization
                value_stats[col] = {
                    "mean": None if np.isnan(mean_val) or np.isinf(mean_val) else mean_val,
                    "std": None if np.isnan(std_val) or np.isinf(std_val) else std_val,
                    "min": None if np.isnan(min_val) or np.isinf(min_val) else min_val,
                    "max": None if np.isnan(max_val) or np.isinf(max_val) else max_val
                }

                # Calculate deviation from overall mean (for defining traits)
                if not np.isnan(mean_val):
                    deviation = mean_val - overall_means[col]
                    trait_deviations.append({
                        "trait": col,
                        "cluster_mean": mean_val,
                        "overall_mean": overall_means[col],
                        "deviation": deviation,
                        "deviation_pct": (deviation / overall_means[col] * 100) if overall_means[col] != 0 else 0
                    })

            # Sort traits by absolute deviation to find defining characteristics
            trait_deviations.sort(key=lambda x: abs(x['deviation']), reverse=True)

            # Select defining traits: ensure all cluster members have at least one of their top 3 traits represented
            cluster_indices = df[df['cluster'] == i].index
            defining_traits = []
            covered_members = set()

            # Start with traits that deviate most from average
            for trait_info in trait_deviations:
                trait_name = trait_info['trait']

                # Check which members have this as a top-3 trait
                for idx in cluster_indices:
                    person_traits = []
                    for col in request.value_columns:
                        person_traits.append((col, df.loc[idx, col]))
                    person_traits.sort(key=lambda x: x[1], reverse=True)
                    top_3_trait_names = [t[0] for t in person_traits[:3]]

                    if trait_name in top_3_trait_names:
                        covered_members.add(idx)

                defining_traits.append(trait_info)

                # Stop when all members are covered or we have 4 traits
                if len(covered_members) >= len(cluster_indices) or len(defining_traits) >= 4:
                    break

            # Demographics summary
            demographics = {}
            for col in request.demographic_columns:
                if col in cluster_data.columns:
                    value_counts = cluster_data[col].value_counts().to_dict()
                    demographics[col] = value_counts

            cluster_stats.append({
                "cluster_id": i,
                "size": len(cluster_data),
                "value_statistics": value_stats,
                "demographics": demographics,
                "centroid": kmeans.cluster_centers_[i].tolist(),
                "defining_traits": defining_traits,
                "coverage": len(covered_members) / len(cluster_indices) if len(cluster_indices) > 0 else 0
            })

        # Calculate distances from each point to all centroids for fuzzy membership
        centroids = kmeans.cluster_centers_
        all_distances = []
        for i in range(len(X_scaled)):
            point_scaled = X_scaled[i]
            distances_to_centroids = []
            for centroid in centroids:
                distance = float(np.linalg.norm(point_scaled - centroid))
                distances_to_centroids.append(distance)
            all_distances.append(distances_to_centroids)

        # Add distances to the dataframe
        df['distances_to_centroids'] = all_distances

        # Prepare response data
        result_data = df.to_dict('records')

        # Add PCA projection for 2D visualization
        pca = PCA(n_components=2)
        pca_coords = pca.fit_transform(X_scaled)

        # Add PCA coordinates to each data point
        pca_projection = []
        for i, coord in enumerate(pca_coords):
            pca_projection.append({
                "x": float(coord[0]),
                "y": float(coord[1]),
                "cluster": int(clusters[i]),
                "distances_to_centroids": all_distances[i]
            })

        return {
            "success": True,
            "clustered_data": result_data,
            "cluster_statistics": cluster_stats,
            "n_clusters": request.n_clusters,
            "value_columns": request.value_columns,
            "demographic_columns": request.demographic_columns,
            "pca_projection": pca_projection,
            "pca_explained_variance": [float(var) for var in pca.explained_variance_ratio_]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Clustering error: {str(e)}")


@app.post("/move-individual")
async def move_individual(request: MoveIndividualRequest):
    """Move an individual from one cluster to another"""
    try:
        if request.project_id not in projects_store:
            raise HTTPException(status_code=404, detail="Project not found")

        project = projects_store[request.project_id]
        data = project['clustered_data']

        if request.individual_index >= len(data):
            raise HTTPException(status_code=400, detail="Invalid individual index")

        # Update cluster assignment
        data[request.individual_index]['cluster'] = request.to_cluster

        # Recalculate statistics
        # (You would implement the statistics recalculation here)

        return {
            "success": True,
            "message": "Individual moved successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error moving individual: {str(e)}")


@app.post("/save-project")
async def save_project(request: SaveProjectRequest):
    """Save project with optional passcode for retrieval"""
    try:
        # Generate passcode if not provided
        passcode = request.passcode or generate_passcode()
        passcode_hash = hash_passcode(passcode)

        # Store project
        projects_store[passcode_hash] = {
            "data": request.project_data,
            "created_at": datetime.utcnow().isoformat(),
            "last_accessed": datetime.utcnow().isoformat()
        }

        # Also return downloadable JSON
        project_file = {
            "passcode": passcode,
            "data": request.project_data,
            "saved_at": datetime.utcnow().isoformat()
        }

        return {
            "success": True,
            "passcode": passcode,
            "message": "Project saved successfully",
            "download_data": project_file
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving project: {str(e)}")


@app.post("/load-project")
async def load_project(request: LoadProjectRequest):
    """Load project using passcode"""
    try:
        passcode_hash = hash_passcode(request.passcode)

        if passcode_hash not in projects_store:
            raise HTTPException(status_code=404, detail="Project not found with this passcode")

        project = projects_store[passcode_hash]
        project["last_accessed"] = datetime.utcnow().isoformat()

        return {
            "success": True,
            "project_data": project["data"],
            "created_at": project["created_at"]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading project: {str(e)}")


@app.post("/upload-project-file")
async def upload_project_file(file: UploadFile = File(...)):
    """Upload a previously downloaded project file"""
    try:
        contents = await file.read()
        project_data = json.loads(contents)

        if "data" not in project_data:
            raise HTTPException(status_code=400, detail="Invalid project file format")

        return {
            "success": True,
            "project_data": project_data["data"],
            "saved_at": project_data.get("saved_at", "unknown")
        }
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON file")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading project file: {str(e)}")


@app.post("/generate-personas")
async def generate_personas(request: GeneratePersonasRequest):
    """Generate descriptive persona identities for each cluster using LLM"""
    try:
        if not openai_client:
            raise HTTPException(
                status_code=503,
                detail="OpenAI API key not configured. Please set OPENAI_API_KEY environment variable."
            )

        # Build a comprehensive prompt for the LLM
        prompt = """You are a student affairs professional helping to create meaningful student group identities.
Based on the cluster statistics below, generate a compelling persona name and description for each student group.

Each persona should:
- Have a short, memorable name (2-4 words) that students would identify with
- Include a brief description (2-3 sentences) that captures the group's core identity
- Emphasize their defining strengths and what makes them unique
- Use positive, student-friendly language that builds identity and belonging

Here are the cluster statistics:

"""

        for i, stats in enumerate(request.cluster_statistics):
            prompt += f"\n### Group {i + 1} ({stats['size']} students)\n"
            prompt += "**Defining Traits:**\n"

            for trait in stats.get('defining_traits', [])[:4]:
                trait_name = trait['trait']
                cluster_mean = trait['cluster_mean']
                deviation_pct = trait['deviation_pct']
                direction = "Higher" if deviation_pct > 0 else "Lower"
                prompt += f"- {trait_name}: {cluster_mean:.1f}/12 ({direction} than average by {abs(deviation_pct):.0f}%)\n"

            prompt += "\n**All Trait Averages (scale 1-12):**\n"
            for trait in request.value_columns:
                if trait in stats['value_statistics']:
                    mean = stats['value_statistics'][trait].get('mean')
                    if mean is not None:
                        prompt += f"- {trait}: {mean:.1f}\n"

        prompt += """\n\nPlease respond with a JSON array containing persona objects. Each object should have:
{
  "cluster_id": <number>,
  "persona_name": "<short memorable name>",
  "description": "<2-3 sentence description>"
}

Return ONLY the JSON array, no other text."""

        # Call OpenAI API
        response = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a helpful assistant that generates student group personas in JSON format."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=2000
        )

        # Parse the response
        response_text = response.choices[0].message.content.strip()

        # Try to extract JSON if it's wrapped in markdown code blocks
        if response_text.startswith("```"):
            # Remove markdown code blocks
            response_text = response_text.split("```")[1]
            if response_text.startswith("json"):
                response_text = response_text[4:].strip()

        personas = json.loads(response_text)

        return {
            "success": True,
            "personas": personas
        }
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse LLM response as JSON: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating personas: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
