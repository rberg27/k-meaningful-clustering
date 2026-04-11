"""
Generate sample Career Leader-style dataset for the landing page demo.

Produces 800 fake Wharton MBA students with:
- 12 Career Leader motivational traits (1-12 scale)
- Demographics (gender, race/ethnicity, origin region, previous industry, undergrad type)
- Independent demographic sampling — archetype is orthogonal to surface traits,
  so the "Manhattan meets the Bronx" story holds up

Runs the same clustering + stats logic as backend/main.py /cluster endpoint, then
bakes in hand-written persona identities so the demo works without OpenAI.

Output: frontend/public/sample-clustered.json (matches /cluster response shape)
"""

import copy
import itertools
import json
import random
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

random.seed(42)
np.random.seed(42)


VALUE_COLUMNS = [
    "Intellectual Challenge",
    "Autonomy",
    "Variety",
    "Lifestyle",
    "Security",
    "Affiliation",
    "Altruism",
    "Prestige",
    "Power",
    "Financial Gain",
    "Recognition",
    "Aesthetics",
]

DEMOGRAPHIC_COLUMNS = [
    "Name",
    "Gender",
    "Race/Ethnicity",
    "Origin Region",
    "Previous Industry",
    "Undergrad",
]


ARCHETYPES = {
    # Cluster 1: Red Lions — Architects. Ambition, power, prestige.
    "Red Lions": {
        "weight": 0.25,
        "means": {
            "Prestige": 10.0,
            "Power": 10.0,
            "Financial Gain": 10.0,
            "Recognition": 9.0,
            "Intellectual Challenge": 8.5,
            "Security": 7.0,
            "Affiliation": 6.5,
            "Variety": 6.0,
            "Autonomy": 6.0,
            "Aesthetics": 5.0,
            "Lifestyle": 5.0,
            "Altruism": 5.0,
        },
        "cluster_color": "#A90533",
        "mascot": "Red Lions",
        "persona_name": "The Architects",
        "short_description": "Ambition, leadership, scale.",
        "description": (
            "Red Lions are the cluster that leans into big decisions. Ambitious, analytical, "
            "drawn to scale — the ones who show up to build institutions, not just careers."
        ),
    },
    # Cluster 2: Green Dragons — Anchors. Community, altruism, affiliation.
    "Green Dragons": {
        "weight": 0.25,
        "means": {
            "Affiliation": 10.0,
            "Altruism": 10.0,
            "Lifestyle": 9.0,
            "Security": 8.5,
            "Aesthetics": 7.0,
            "Intellectual Challenge": 7.0,
            "Variety": 6.5,
            "Autonomy": 6.0,
            "Financial Gain": 5.5,
            "Recognition": 5.0,
            "Prestige": 5.0,
            "Power": 4.0,
        },
        "cluster_color": "#2E7D4F",
        "mascot": "Green Dragons",
        "persona_name": "The Anchors",
        "short_description": "People, community, the long game.",
        "description": (
            "Green Dragons measure success by the rooms they leave warmer than they found them. "
            "People-first, grounded, patient. The cluster that remembers who needs a hand."
        ),
    },
    # Cluster 3: Yellow Bees — Makers. Curiosity, independence, building.
    "Yellow Bees": {
        "weight": 0.25,
        "means": {
            "Intellectual Challenge": 10.0,
            "Autonomy": 10.0,
            "Variety": 9.0,
            "Aesthetics": 8.0,
            "Lifestyle": 7.0,
            "Altruism": 6.5,
            "Affiliation": 6.0,
            "Financial Gain": 5.5,
            "Recognition": 5.0,
            "Power": 4.5,
            "Prestige": 4.0,
            "Security": 4.0,
        },
        "cluster_color": "#D4A017",
        "mascot": "Yellow Bees",
        "persona_name": "The Makers",
        "short_description": "Curiosity, independence, craft.",
        "description": (
            "Yellow Bees are the cluster that turns questions into companies. Curious, independent, "
            "suspicious of the status quo. They'd rather build it than be handed it."
        ),
    },
    # Cluster 4: Orange Tigers — Mavericks. Variety, aesthetics, unconventional paths.
    "Orange Tigers": {
        "weight": 0.25,
        "means": {
            "Variety": 10.0,
            "Aesthetics": 10.0,
            "Autonomy": 9.0,
            "Intellectual Challenge": 8.5,
            "Recognition": 7.5,
            "Affiliation": 7.0,
            "Altruism": 6.5,
            "Financial Gain": 6.0,
            "Prestige": 6.0,
            "Power": 5.5,
            "Lifestyle": 6.0,
            "Security": 3.5,
        },
        "cluster_color": "#E85D1F",
        "mascot": "Orange Tigers",
        "persona_name": "The Mavericks",
        "short_description": "Creativity, range, unconventional paths.",
        "description": (
            "Orange Tigers collect unusual experiences the way others collect credentials. "
            "Creative, restless, and suspicious of straight lines. The cluster where odd resumes become assets."
        ),
    },
}


FIRST_NAMES = [
    "Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Sam", "Jamie",
    "Maya", "Priya", "Wei", "Arjun", "Chen", "Hiroshi", "Yuki", "Ji-woo",
    "Amara", "Kwame", "Aisha", "Zainab", "Tunde", "Nia", "Jamal", "Imani",
    "Sofia", "Diego", "Lucia", "Mateo", "Isabella", "Javier", "Camila", "Ana",
    "Emma", "Liam", "Olivia", "Noah", "Ava", "Ethan", "Mia", "Lucas",
    "Fatima", "Omar", "Layla", "Hassan", "Noor", "Yousef", "Zahra", "Karim",
    "Daniil", "Anya", "Sergey", "Natasha", "Dimitri", "Irina", "Ivan", "Katya",
    "Rohan", "Aanya", "Vikram", "Meera", "Rahul", "Kavya", "Aditya", "Shreya",
]

LAST_NAMES = [
    "Chen", "Patel", "Kim", "Nguyen", "Singh", "Wang", "Garcia", "Rodriguez",
    "Martinez", "Hernandez", "Lopez", "Gonzalez", "Perez", "Ramirez", "Flores",
    "Williams", "Johnson", "Jones", "Brown", "Davis", "Miller", "Wilson", "Moore",
    "Taylor", "Anderson", "Thomas", "Jackson", "White", "Harris", "Martin",
    "Okonkwo", "Adeyemi", "Diallo", "Osei", "Nkomo", "Mensah", "Afolabi",
    "Abadi", "Haddad", "Khoury", "Nasser", "Sultan", "Rahman", "Malik",
    "Ivanov", "Petrov", "Sokolov", "Volkov", "Kuznetsov", "Novak",
    "Rossi", "Ferrari", "Ricci", "Marino", "Conti", "Greco",
    "Svensson", "Larsen", "Hansen", "Andersen", "Nielsen",
]

RACES = [
    ("White", 0.33),
    ("Asian", 0.27),
    ("Hispanic/Latino", 0.15),
    ("Black/African American", 0.13),
    ("Multi-racial", 0.08),
    ("Middle Eastern", 0.04),
]

ORIGIN_REGIONS = [
    ("Northeast US", 0.22),
    ("South US", 0.15),
    ("Midwest US", 0.12),
    ("West US", 0.16),
    ("International — Asia", 0.15),
    ("International — Europe", 0.08),
    ("International — Latin America", 0.06),
    ("International — Africa", 0.03),
    ("International — Middle East", 0.03),
]

INDUSTRIES = [
    ("Management Consulting", 0.24),
    ("Investment Banking", 0.14),
    ("Private Equity / VC", 0.08),
    ("Technology", 0.16),
    ("Healthcare / Biotech", 0.08),
    ("Nonprofit / Social Impact", 0.07),
    ("Military / Government", 0.06),
    ("Education", 0.04),
    ("Entrepreneurship", 0.06),
    ("Media / Entertainment", 0.04),
    ("Energy / Industrial", 0.03),
]

UNDERGRADS = [
    ("Ivy League", 0.18),
    ("Top 20 Private", 0.22),
    ("Top Public (UC, UMich, UT, etc.)", 0.22),
    ("Other US Private", 0.12),
    ("Other US Public", 0.10),
    ("International University", 0.16),
]

GENDERS = [
    ("Male", 0.52),
    ("Female", 0.46),
    ("Non-binary", 0.02),
]


def weighted_choice(options):
    values, weights = zip(*options)
    return random.choices(values, weights=weights, k=1)[0]


def sample_student(archetype_name, student_id):
    archetype = ARCHETYPES[archetype_name]
    means = archetype["means"]

    traits = {}
    for trait in VALUE_COLUMNS:
        value = np.random.normal(means[trait], 1.2)
        value = max(1.0, min(12.0, value))
        traits[trait] = round(float(value), 1)

    first = random.choice(FIRST_NAMES)
    last = random.choice(LAST_NAMES)
    name = f"{first} {last}"

    demographics = {
        "Name": name,
        "Gender": weighted_choice(GENDERS),
        "Race/Ethnicity": weighted_choice(RACES),
        "Origin Region": weighted_choice(ORIGIN_REGIONS),
        "Previous Industry": weighted_choice(INDUSTRIES),
        "Undergrad": weighted_choice(UNDERGRADS),
    }

    return {**demographics, **traits, "_true_archetype": archetype_name}


def generate_students(n=800):
    archetype_names = list(ARCHETYPES.keys())
    weights = [ARCHETYPES[name]["weight"] for name in archetype_names]

    assignments = random.choices(archetype_names, weights=weights, k=n)

    students = []
    for i, archetype_name in enumerate(assignments):
        students.append(sample_student(archetype_name, i))

    return students


DIVERSITY_DIMENSIONS = ["Gender", "Race/Ethnicity", "Origin Region", "Previous Industry"]


def assign_learning_teams(students, n_teams=144, max_team_size=6):
    """Simulate Wharton's bottom-up process: greedy assignment that maximizes
    demographic diversity within each 5-6 person Learning Team.

    Goes through students in random order, placing each into the team that has
    the lowest overlap with their demographic profile. Ties break by smaller team.
    """
    teams = [[] for _ in range(n_teams)]
    shuffled = students[:]
    random.shuffle(shuffled)

    for student in shuffled:
        best_team_idx = None
        best_score = float("inf")

        for t_idx, team in enumerate(teams):
            if len(team) >= max_team_size:
                continue

            overlap = 0
            for teammate in team:
                for dim in DIVERSITY_DIMENSIONS:
                    if teammate[dim] == student[dim]:
                        overlap += 1

            # Heavy weight on overlap, tie-break by current size (smaller first).
            score = overlap * 100 + len(team)

            if score < best_score:
                best_score = score
                best_team_idx = t_idx

        teams[best_team_idx].append(student)

    for team_idx, team in enumerate(teams):
        for student in team:
            student["Learning Team"] = f"LT-{team_idx + 1:03d}"

    return teams


def cluster_teams_with_rebalance(students, teams, n_clusters=4, tolerance=12):
    """Bottom-up pipeline with rebalance:

    1. Compute each team's average value vector.
    2. Cluster teams by those vectors.
    3. Rebalance team-to-cluster assignments so clusters end up roughly the same
       total student count. Moves the team from each oversized cluster whose
       value profile is closest to an undersized cluster (least "loyalty" to its
       current assignment).

    Returns (df, kmeans, student_scaled) matching the previous contract.
    """
    df = pd.DataFrame(students)

    team_matrix = np.array([
        np.mean([[s[col] for col in VALUE_COLUMNS] for s in team], axis=0)
        for team in teams if team
    ])
    team_ids = [idx for idx, team in enumerate(teams) if team]

    student_matrix = df[VALUE_COLUMNS].to_numpy()
    scaler = StandardScaler().fit(student_matrix)
    team_scaled = scaler.transform(team_matrix)
    student_scaled = scaler.transform(student_matrix)

    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    initial_clusters = kmeans.fit_predict(team_scaled)

    team_to_cluster = {team_ids[i]: int(initial_clusters[i]) for i in range(len(team_ids))}
    team_vec_lookup = {team_ids[i]: team_scaled[i] for i in range(len(team_ids))}

    target_size = len(students) // n_clusters

    def cluster_sizes():
        sizes = {c: 0 for c in range(n_clusters)}
        for tid, cl in team_to_cluster.items():
            sizes[cl] += len(teams[tid])
        return sizes

    for _ in range(2000):
        sizes = cluster_sizes()
        over = [c for c, s in sizes.items() if s > target_size + tolerance]
        under = [c for c, s in sizes.items() if s < target_size - tolerance]
        if not over or not under:
            break

        best_move = None  # (cost_increase, team_id, dst_cluster)
        for src in over:
            src_team_ids = [tid for tid, cl in team_to_cluster.items() if cl == src]
            for tid in src_team_ids:
                vec = team_vec_lookup[tid]
                src_dist = float(np.linalg.norm(vec - kmeans.cluster_centers_[src]))
                for dst in under:
                    dst_dist = float(np.linalg.norm(vec - kmeans.cluster_centers_[dst]))
                    cost_increase = dst_dist - src_dist
                    if best_move is None or cost_increase < best_move[0]:
                        best_move = (cost_increase, tid, dst)

        if best_move is None:
            break
        _, team_id, dst = best_move
        team_to_cluster[team_id] = dst

    student_cluster = np.zeros(len(df), dtype=int)
    for i, student in enumerate(students):
        team_idx = int(student["Learning Team"].split("-")[1]) - 1
        student_cluster[i] = team_to_cluster[team_idx]

    df["cluster"] = student_cluster
    return df, kmeans, student_scaled


def run_top_down_pipeline(students, n_clusters=4, tolerance=10):
    """Option A (top-down): cluster all students directly by values, then rebalance
    sizes AND diversity. Size rebalance moves boundary students one-way; diversity
    rebalance uses size-preserving swaps to tighten demographic distributions.
    Returns (df, kmeans, X_scaled).
    """
    df = pd.DataFrame(students)
    X = df[VALUE_COLUMNS].to_numpy()
    scaler = StandardScaler().fit(X)
    X_scaled = scaler.transform(X)

    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    assignments = kmeans.fit_predict(X_scaled).astype(int)

    target_size = len(students) // n_clusters

    # Pass 1: balance cluster sizes by moving individuals.
    for _ in range(10000):
        sizes = np.bincount(assignments, minlength=n_clusters)
        over = [int(c) for c in range(n_clusters) if sizes[c] > target_size + tolerance]
        under = [int(c) for c in range(n_clusters) if sizes[c] < target_size - tolerance]
        if not over or not under:
            break

        best_move = None
        for src in over:
            src_indices = np.where(assignments == src)[0]
            for idx in src_indices:
                vec = X_scaled[idx]
                src_dist = float(np.linalg.norm(vec - kmeans.cluster_centers_[src]))
                for dst in under:
                    dst_dist = float(np.linalg.norm(vec - kmeans.cluster_centers_[dst]))
                    cost = dst_dist - src_dist
                    if best_move is None or cost < best_move[0]:
                        best_move = (cost, int(idx), dst)

        if best_move is None:
            break
        _, idx, dst = best_move
        assignments[idx] = dst

    df["cluster"] = assignments

    # Pass 2: balance demographics via size-preserving swaps.
    df = balance_diversity_swaps(df, X_scaled, kmeans, n_clusters)

    if "Learning Team" in df.columns:
        df = df.drop(columns=["Learning Team"])
    return df, kmeans, X_scaled


def balance_diversity_swaps(df, X_scaled, kmeans, n_clusters, max_iters=3000):
    """Swap boundary students between clusters to tighten demographic distributions.
    Uses a global badness function (squared deviation from per-cluster targets across
    all demographic dimensions) and only accepts swaps that strictly improve it.
    Cluster sizes are preserved because every move is a swap.
    """
    df = df.copy().reset_index(drop=True)
    dims = ["Gender", "Race/Ethnicity", "Origin Region", "Previous Industry"]

    # Per-dimension target counts (if the class were perfectly evenly distributed).
    targets = {}
    for dim in dims:
        overall = df[dim].value_counts().to_dict()
        targets[dim] = {cat: count / n_clusters for cat, count in overall.items()}

    # Live counts: counts[dim][cluster][cat]
    counts = {dim: [dict() for _ in range(n_clusters)] for dim in dims}
    for idx in df.index:
        c = int(df.at[idx, "cluster"])
        for dim in dims:
            cat = df.at[idx, dim]
            counts[dim][c][cat] = counts[dim][c].get(cat, 0) + 1

    def contrib(dim, c, cat):
        return (counts[dim][c].get(cat, 0) - targets[dim].get(cat, 0)) ** 2

    def delta_for_swap(i1, i2):
        c1 = int(df.at[i1, "cluster"])
        c2 = int(df.at[i2, "cluster"])
        if c1 == c2:
            return 0.0
        delta = 0.0
        for dim in dims:
            cat1 = df.at[i1, dim]
            cat2 = df.at[i2, dim]
            if cat1 == cat2:
                continue
            before = contrib(dim, c1, cat1) + contrib(dim, c1, cat2) \
                   + contrib(dim, c2, cat1) + contrib(dim, c2, cat2)

            counts[dim][c1][cat1] = counts[dim][c1].get(cat1, 0) - 1
            counts[dim][c1][cat2] = counts[dim][c1].get(cat2, 0) + 1
            counts[dim][c2][cat2] = counts[dim][c2].get(cat2, 0) - 1
            counts[dim][c2][cat1] = counts[dim][c2].get(cat1, 0) + 1

            after = contrib(dim, c1, cat1) + contrib(dim, c1, cat2) \
                  + contrib(dim, c2, cat1) + contrib(dim, c2, cat2)

            counts[dim][c1][cat1] += 1
            counts[dim][c1][cat2] -= 1
            counts[dim][c2][cat2] += 1
            counts[dim][c2][cat1] -= 1

            delta += after - before
        return delta

    def commit_swap(i1, i2):
        c1 = int(df.at[i1, "cluster"])
        c2 = int(df.at[i2, "cluster"])
        for dim in dims:
            cat1 = df.at[i1, dim]
            cat2 = df.at[i2, dim]
            counts[dim][c1][cat1] -= 1
            counts[dim][c1][cat2] = counts[dim][c1].get(cat2, 0) + 1
            counts[dim][c2][cat2] -= 1
            counts[dim][c2][cat1] = counts[dim][c2].get(cat1, 0) + 1
        df.at[i1, "cluster"] = c2
        df.at[i2, "cluster"] = c1

    def cluster_indices(c):
        return df.index[df["cluster"] == c].tolist()

    for _ in range(max_iters):
        # Find the worst (dim, cluster, category) imbalance.
        worst = None  # (excess, dim, over_c, over_cat)
        for dim in dims:
            for c in range(n_clusters):
                for cat in targets[dim]:
                    excess = counts[dim][c].get(cat, 0) - targets[dim][cat]
                    if worst is None or excess > worst[0]:
                        worst = (excess, dim, c, cat)

        if worst is None or worst[0] < 1.0:
            break

        _, dim, over_c, over_cat = worst

        # Most deficit cluster for this category.
        deficits = []
        for c in range(n_clusters):
            if c == over_c:
                continue
            d = counts[dim][c].get(over_cat, 0) - targets[dim][over_cat]
            deficits.append((d, c))
        deficits.sort()
        if not deficits or deficits[0][0] > -0.5:
            # No cluster to absorb — try a different imbalance by moving on.
            break
        under_c = deficits[0][1]

        # Candidate pool: over_c students with over_cat, and under_c students without.
        over_candidates = [
            i for i in cluster_indices(over_c) if df.at[i, dim] == over_cat
        ]
        under_candidates = [
            i for i in cluster_indices(under_c) if df.at[i, dim] != over_cat
        ]
        if not over_candidates or not under_candidates:
            break

        # Score by centroid distance so we prefer boundary swaps (preserve values coherence).
        under_centroid = kmeans.cluster_centers_[under_c]
        over_centroid = kmeans.cluster_centers_[over_c]
        over_candidates.sort(key=lambda i: float(np.linalg.norm(X_scaled[i] - under_centroid)))
        under_candidates.sort(key=lambda i: float(np.linalg.norm(X_scaled[i] - over_centroid)))

        # Try the top-N x top-N candidate pairs for the best swap that reduces global badness.
        best_delta = 0.0
        best_pair = None
        for i1 in over_candidates[:15]:
            for i2 in under_candidates[:15]:
                d = delta_for_swap(i1, i2)
                if d < best_delta:
                    best_delta = d
                    best_pair = (i1, i2)

        if best_pair is None:
            break
        commit_swap(*best_pair)

    return df


def run_bottom_up_pipeline(students, n_clusters=4, tolerance=10):
    """Option B (bottom-up): form Learning Teams, cluster by team averages,
    rebalance by moving whole teams. Students inherit their team's cluster.
    """
    teams = assign_learning_teams(students, n_teams=144, max_team_size=6)
    df, kmeans, X_scaled = cluster_teams_with_rebalance(
        students, teams, n_clusters=n_clusters, tolerance=tolerance
    )
    return df, kmeans, X_scaled


def build_option_output(df, kmeans, X_scaled, n_clusters):
    """Compute cluster stats, defining traits, PCA projection, and the full output
    dict for a given clustered dataframe. Used by both Option A and Option B."""
    clusters = df["cluster"].to_numpy()

    overall_means = {col: float(df[col].mean()) for col in VALUE_COLUMNS}

    cluster_stats = []
    for i in range(n_clusters):
        cluster_data = df[df["cluster"] == i]

        value_stats = {}
        trait_deviations = []

        for col in VALUE_COLUMNS:
            mean_val = float(cluster_data[col].mean())
            std_val = float(cluster_data[col].std())
            min_val = float(cluster_data[col].min())
            max_val = float(cluster_data[col].max())

            value_stats[col] = {
                "mean": mean_val,
                "std": std_val,
                "min": min_val,
                "max": max_val,
            }

            deviation = mean_val - overall_means[col]
            trait_deviations.append({
                "trait": col,
                "cluster_mean": mean_val,
                "overall_mean": overall_means[col],
                "deviation": deviation,
                "deviation_pct": (deviation / overall_means[col] * 100) if overall_means[col] != 0 else 0,
            })

        trait_deviations.sort(key=lambda x: abs(x["deviation"]), reverse=True)
        defining_traits = trait_deviations[:4]

        demographics = {}
        for col in DEMOGRAPHIC_COLUMNS:
            if col == "Name":
                continue
            value_counts = cluster_data[col].value_counts().to_dict()
            demographics[col] = value_counts

        cluster_stats.append({
            "cluster_id": i,
            "size": len(cluster_data),
            "value_statistics": value_stats,
            "demographics": demographics,
            "centroid": kmeans.cluster_centers_[i].tolist(),
            "defining_traits": defining_traits,
            "coverage": 1.0,
        })

    # Distances + PCA
    centroids = kmeans.cluster_centers_
    all_distances = []
    for i in range(len(X_scaled)):
        point = X_scaled[i]
        distances = [float(np.linalg.norm(point - c)) for c in centroids]
        all_distances.append(distances)

    df["distances_to_centroids"] = all_distances

    pca = PCA(n_components=2)
    pca_coords = pca.fit_transform(X_scaled)

    pca_projection = [
        {
            "x": float(coord[0]),
            "y": float(coord[1]),
            "cluster": int(clusters[i]),
            "distances_to_centroids": all_distances[i],
        }
        for i, coord in enumerate(pca_coords)
    ]

    return {
        "clustered_data": df.drop(columns=["_true_archetype"]).to_dict("records"),
        "cluster_statistics": cluster_stats,
        "n_clusters": n_clusters,
        "value_columns": VALUE_COLUMNS,
        "demographic_columns": [c for c in DEMOGRAPHIC_COLUMNS if c != "Name"] + ["Name"],
        "pca_projection": pca_projection,
        "pca_explained_variance": [float(v) for v in pca.explained_variance_ratio_],
        "success": True,
    }


def assign_personas(result, students):
    """Map each discovered cluster to a unique archetype via minimum-cost one-to-one
    assignment, and attach a small demographic summary per cluster so identity cards
    can show diversity inline.
    """
    df = pd.DataFrame(students)
    df["cluster"] = [row["cluster"] for row in result["clustered_data"]]

    archetype_names = list(ARCHETYPES.keys())
    n_clusters = result["n_clusters"]
    assert n_clusters == len(archetype_names), \
        "This mapping assumes #clusters == #archetypes"

    cluster_centroids = np.array([
        df[df["cluster"] == cid][VALUE_COLUMNS].mean().to_numpy()
        for cid in range(n_clusters)
    ])
    archetype_centroids = np.array([
        [ARCHETYPES[name]["means"][col] for col in VALUE_COLUMNS]
        for name in archetype_names
    ])

    best_perm = None
    best_cost = float("inf")
    for perm in itertools.permutations(range(n_clusters)):
        cost = 0.0
        for cluster_id in range(n_clusters):
            archetype_idx = perm[cluster_id]
            diff = cluster_centroids[cluster_id] - archetype_centroids[archetype_idx]
            cost += float(np.linalg.norm(diff))
        if cost < best_cost:
            best_cost = cost
            best_perm = perm

    def pct(cluster_df, column, match_fn):
        if len(cluster_df) == 0:
            return 0.0
        matches = cluster_df[column].apply(match_fn).sum()
        return round(100.0 * matches / len(cluster_df), 1)

    personas = []
    for cluster_id in range(n_clusters):
        archetype_name = archetype_names[best_perm[cluster_id]]
        archetype = ARCHETYPES[archetype_name]
        cluster_df = df[df["cluster"] == cluster_id]
        personas.append({
            "cluster_id": cluster_id,
            "mascot": archetype["mascot"],
            "cluster_color": archetype["cluster_color"],
            "persona_name": archetype["persona_name"],
            "short_description": archetype["short_description"],
            "description": archetype["description"],
            "diversity": {
                "pct_female": pct(cluster_df, "Gender", lambda v: v == "Female"),
                "pct_international": pct(cluster_df, "Origin Region",
                                         lambda v: isinstance(v, str) and v.startswith("International")),
                "pct_bipoc": pct(cluster_df, "Race/Ethnicity", lambda v: v != "White"),
                "pct_outside_fc": pct(cluster_df, "Previous Industry",
                                       lambda v: v not in (
                                           "Management Consulting",
                                           "Investment Banking",
                                           "Private Equity / VC",
                                       )),
            },
        })

    result["personas"] = personas
    return result


def compute_diversity_preservation(students, result):
    """Compute overall cohort percentages + per-cluster percentages for a handful of
    demographic dimensions, so the landing page can show diversity is preserved."""
    df = pd.DataFrame(students)
    df["cluster"] = [row["cluster"] for row in result["clustered_data"]]
    n_total = len(df)

    dimensions = [
        {
            "key": "Female",
            "label": "% Female",
            "column": "Gender",
            "match": lambda v: v == "Female",
        },
        {
            "key": "International",
            "label": "% International",
            "column": "Origin Region",
            "match": lambda v: isinstance(v, str) and v.startswith("International"),
        },
        {
            "key": "Non-White",
            "label": "% BIPOC",
            "column": "Race/Ethnicity",
            "match": lambda v: v != "White",
        },
        {
            "key": "Non-Finance-Consulting",
            "label": "% Outside Finance/Consulting",
            "column": "Previous Industry",
            "match": lambda v: v not in ("Management Consulting", "Investment Banking", "Private Equity / VC"),
        },
    ]

    rows = []
    for dim in dimensions:
        overall_match = df[dim["column"]].apply(dim["match"])
        overall_pct = round(100.0 * overall_match.sum() / n_total, 1)

        per_cluster = []
        for cluster_id in range(result["n_clusters"]):
            cluster_df = df[df["cluster"] == cluster_id]
            if len(cluster_df) == 0:
                per_cluster.append(None)
                continue
            cluster_match = cluster_df[dim["column"]].apply(dim["match"])
            per_cluster.append(round(100.0 * cluster_match.sum() / len(cluster_df), 1))

        rows.append({
            "label": dim["label"],
            "overall": overall_pct,
            "per_cluster": per_cluster,
        })

    result["diversity_preservation"] = rows
    return result


def compute_class_summary(students):
    df = pd.DataFrame(students)
    n = len(df)
    return {
        "size": n,
        "pct_female": round(100.0 * (df["Gender"] == "Female").sum() / n, 1),
        "pct_international": round(
            100.0 * df["Origin Region"].apply(lambda v: isinstance(v, str) and v.startswith("International")).sum() / n,
            1,
        ),
        "pct_bipoc": round(100.0 * (df["Race/Ethnicity"] != "White").sum() / n, 1),
        "pct_outside_fc": round(
            100.0 * df["Previous Industry"].apply(
                lambda v: v not in ("Management Consulting", "Investment Banking", "Private Equity / VC")
            ).sum() / n,
            1,
        ),
    }


def build_option(students_pool, pipeline_fn, n_clusters=4):
    """Run a pipeline against an isolated copy of the student pool and return the
    full result dict including personas."""
    students = copy.deepcopy(students_pool)
    df, kmeans, X_scaled = pipeline_fn(students, n_clusters=n_clusters)
    result = build_option_output(df, kmeans, X_scaled, n_clusters)
    result = assign_personas(result, students)
    return result


def main():
    students = generate_students(800)
    class_summary = compute_class_summary(students)

    option_a = build_option(students, run_top_down_pipeline, n_clusters=4)
    option_b = build_option(students, run_bottom_up_pipeline, n_clusters=4)

    output = {
        "class_summary": class_summary,
        "option_a": option_a,
        "option_b": option_b,
    }

    output_path = Path(__file__).parent.parent / "frontend" / "public" / "sample-clustered.json"
    output_path.parent.mkdir(parents=True, exist_ok=True)

    with open(output_path, "w") as f:
        json.dump(output, f, indent=2)

    print(f"Generated {class_summary['size']}-student class")
    print(f"  Class: {class_summary['pct_female']}% F | {class_summary['pct_international']}% intl | "
          f"{class_summary['pct_bipoc']}% BIPOC | {class_summary['pct_outside_fc']}% outside F/C")
    print(f"Wrote {output_path}")

    for label, option in [("Option A (top-down)", option_a), ("Option B (bottom-up)", option_b)]:
        print(f"\n{label}:")
        for persona in option["personas"]:
            stats = next(s for s in option["cluster_statistics"] if s["cluster_id"] == persona["cluster_id"])
            d = persona["diversity"]
            print(
                f"  C{persona['cluster_id']+1} {persona['persona_name']:<16} "
                f"{stats['size']:>4} students | "
                f"{d['pct_female']:>5}% F | {d['pct_international']:>5}% intl | "
                f"{d['pct_bipoc']:>5}% BIPOC | {d['pct_outside_fc']:>5}% outside F/C"
            )


if __name__ == "__main__":
    main()
