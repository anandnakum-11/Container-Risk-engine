# SmartContainer Risk Engine

**AI-Powered Customs Fraud Detection for Shipping Containers**

SmartContainer Risk Engine is a full-stack application that uses machine learning to detect anomalous and potentially fraudulent shipping containers at customs checkpoints. It combines supervised classification (XGBoost) with unsupervised anomaly detection (Isolation Forest) to flag high-risk containers in real time.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [ML Pipeline](#ml-pipeline)
  - [Feature Engineering](#feature-engineering)
  - [XGBoost Classifier](#xgboost-classifier)
  - [Isolation Forest Anomaly Detection](#isolation-forest-anomaly-detection)
  - [Risk Classification](#risk-classification)
- [Anomaly Detection Types](#anomaly-detection-types)
- [API Endpoints](#api-endpoints)
- [Data Format](#data-format)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Project Structure](#project-structure)
- [Pages & Features](#pages--features)
- [Theme System](#theme-system)

---

## Features

- **Dual ML Models** — XGBoost for supervised risk classification + Isolation Forest for unsupervised anomaly detection
- **5 Anomaly Detection Types** — Weight mismatch, value anomaly, importer risk, ML outlier, and extended dwell time
- **Rich Explanations** — Every flagged container includes detailed, human-readable explanations with actual values and deviation percentages
- **Real-Time Predictions** — Upload a CSV and get instant risk scores for all containers
- **Single Container Simulation** — Test individual containers through the Simulate Risk page
- **Interactive Analytics** — Confusion matrix, ROC/PR curves, risk distribution charts, scatter plots
- **Dark/Light Theme** — Full theme system with localStorage persistence
- **CSV Export** — Download prediction results as CSV
- **Animated UI** — Premium glass-morphism design with Framer Motion animations

---

## Architecture

```
┌────────────────────────┐       ┌────────────────────────┐
│     React Frontend     │       │    FastAPI Backend      │
│     (Vite, Port 5173)  │◄─────►│    (Uvicorn, Port 8000)│
│                        │  REST │                        │
│  • Dashboard           │  API  │  • XGBoost Model       │
│  • Analytics           │       │  • Isolation Forest    │
│  • Alerts              │       │  • Feature Engineering │
│  • Upload / Results    │       │  • Prediction Service  │
│  • Simulate Risk       │       │  • CSV/Excel Parsing   │
└────────────────────────┘       └────────────────────────┘
                                          │
                                          ▼
                                 ┌──────────────────┐
                                 │  historical_data  │
                                 │    (54,000 rows)   │
                                 │   Training Data   │
                                 └──────────────────┘
```

---

## Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **Python 3.13** | Runtime |
| **FastAPI** | REST API framework |
| **Uvicorn** | ASGI server |
| **XGBoost** | Supervised risk classification |
| **scikit-learn** | Isolation Forest, preprocessing, metrics |
| **Pandas / NumPy** | Data manipulation |
| **Joblib** | Model serialization |
| **OpenPyXL** | Excel file support |

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI framework |
| **Vite 7** | Build tool & dev server |
| **React Router DOM** | Client-side routing |
| **Recharts** | Charts & data visualization |
| **Framer Motion** | Animations & transitions |
| **Lucide React** | Icon library |
| **React Simple Maps** | World map visualization |
| **React Dropzone** | File upload drag & drop |
| **Axios** | HTTP client |
| **Tailwind CSS** | Utility-first CSS |

---

## ML Pipeline

### Feature Engineering

The engine computes the following features from raw shipment data:

| Feature | Formula | Purpose |
|---|---|---|
| `weight_diff` | `Measured_Weight - Declared_Weight` | Absolute weight discrepancy |
| `weight_mismatch_pct` | `abs(weight_diff) / Declared_Weight` | Percentage deviation in weight |
| `value_per_weight` | `Declared_Value / Declared_Weight` | Value density ratio |
| `weight_anomaly` | `1 if weight_mismatch_pct > 0.08` | Binary flag: >8% weight mismatch |
| `value_anomaly` | `1 if value_per_weight > 95th percentile` | Binary flag: abnormally high value density |
| `importer_anomaly` | `1 if importer_activity < 5th percentile` | Binary flag: low-activity importer |
| `importer_activity` | Count of shipments per `Importer_ID` | Importer shipment frequency |
| `route_code` | LabelEncoded `Origin → Destination` | Encoded trade route |

### XGBoost Classifier

Supervised binary classifier trained on historical customs data with optimized hyperparameters:

```
n_estimators     = 400
max_depth        = 6
learning_rate    = 0.05
subsample        = 0.8
colsample_bytree = 0.8
min_child_weight = 3
gamma            = 0.05
reg_alpha        = 0.05
reg_lambda       = 1.0
scale_pos_weight = auto (handles class imbalance)
eval_metric      = logloss
random_state     = 42
```

- Uses **stratified 80/20 train/test split** for honest evaluation
- Handles **class imbalance** via `scale_pos_weight` (ratio of negative to positive samples)
- Regularization parameters prevent overfitting

### Isolation Forest Anomaly Detection

Unsupervised anomaly detector running in parallel with XGBoost:

```
contamination = 0.05    (flags top 5% as outliers)
random_state  = 42
```

Operates on the same engineered features to identify multivariate outliers that may not match any single rule-based anomaly pattern.

### Risk Classification

| XGBoost Probability | Classification |
|---|---|
| > 0.4 | **Critical** (high risk) |
| ≤ 0.4 | **Low** (normal) |

---

## Anomaly Detection Types

The system detects **5 types of anomalies**, each producing detailed explanations with actual values:

### 1. Weight Mismatch
- **Trigger:** Declared vs. measured weight deviation exceeds **8%**
- **Example:** *"Weight mismatch: declared 1200kg vs measured 1350kg (12.5% deviation)"*
- **Indicates:** Possible smuggling, under-declaration, or mis-labeling

### 2. Value Anomaly
- **Trigger:** Value-to-weight ratio exceeds the **95th percentile**
- **Example:** *"Unusual value-to-weight ratio: $83.33/kg (95th-percentile threshold exceeded)"*
- **Indicates:** Over-invoicing, under-invoicing of weight, or high-value contraband

### 3. Importer Risk
- **Trigger:** Importer's total shipment activity falls below the **5th percentile**
- **Example:** *"Low-activity importer (only 2 shipments on record) — potential shell entity"*
- **Indicates:** Shell companies, newly created importers used for one-time fraud

### 4. ML Isolation Forest Outlier
- **Trigger:** Isolation Forest model flags the container as an outlier (top 5%)
- **Example:** *"Isolation Forest flagged abnormal feature pattern — multivariate outlier"*
- **Indicates:** Unusual combination of features that doesn't match any single rule but is statistically anomalous

### 5. Extended Dwell Time
- **Trigger:** Container dwell time at port exceeds **72 hours**
- **Example:** *"Extended dwell time: 120.0h at port (>72h threshold)"*
- **Indicates:** Delayed clearance, possible inspection hold, or intentional stalling

> **Note:** A single container can trigger multiple anomaly types simultaneously. Explanations are joined with semicolons for multi-anomaly containers.

---

## API Endpoints

All endpoints are prefixed with `/api`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/status` | Check if the ML model is trained and ready |
| `GET` | `/api/metrics` | Get model evaluation metrics (accuracy, F1, precision, recall, confusion matrix, ROC, PR curves) |
| `POST` | `/api/upload` | Upload CSV/Excel file and run predictions (alias for `/predict`) |
| `POST` | `/api/predict` | Upload CSV/Excel file and get risk predictions for all rows |
| `POST` | `/api/predict-single` | Submit single container JSON and get risk prediction |
| `GET` | `/api/download` | Download last prediction results as CSV |
| `GET` | `/api/sample` | Download a sample CSV template with example data |

### Example: Single Container Prediction

```json
POST /api/predict-single
{
  "Container_ID": "CONT999",
  "Origin_Country": "China",
  "Destination_Country": "USA",
  "Destination_Port": "Los Angeles",
  "Shipping_Line": "COSCO",
  "Trade_Regime (Import / Export / Transit)": "Import",
  "Declared_Value": 50000,
  "Declared_Weight": 1200,
  "Measured_Weight": 1350,
  "Dwell_Time_Hours": 48,
  "Importer_ID": "IMP_001"
}
```

---

## Data Format

### Required CSV Columns

| Column | Type | Description |
|---|---|---|
| `Container_ID` | String | Unique container identifier |
| `Origin_Country` | String | Country of origin |
| `Destination_Country` | String | Destination country |
| `Destination_Port` | String | Port of arrival |
| `Shipping_Line` | String | Shipping carrier name |
| `Trade_Regime (Import / Export / Transit)` | String | Type of trade |
| `Declared_Value` | Numeric | Declared goods value (USD) |
| `Declared_Weight` | Numeric | Declared weight (kg) |
| `Measured_Weight` | Numeric | Measured weight at port (kg) |
| `Dwell_Time_Hours` | Numeric | Hours container has been at port |
| `Importer_ID` | String | Importer identifier |
| `Clearance_Status` | String | *(Training data only)* — `Clear`, `Low Risk`, or `Detained` |

> Download a sample CSV from the `/api/sample` endpoint or from the Upload page.

---

## Getting Started

### Prerequisites

- **Python 3.10+** (tested with 3.13)
- **Node.js 18+** and **npm**

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server (trains model on startup using historical_data.csv)
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The backend will automatically train the XGBoost and Isolation Forest models on startup using `data/historical_data.csv`.

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173` and proxies API requests to the backend at `http://localhost:8000`.

### Production Build

```bash
cd frontend
npm run build
```

Built files will be output to `frontend/dist/`.

---

## Project Structure

```
hackamined/
├── .gitignore                         # Git ignore rules
├── README.md                          # This file
├── backend/
│   ├── main.py                        # FastAPI app entry, CORS config, startup training
│   ├── requirements.txt               # Python dependencies
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes.py                  # API endpoint definitions
│   ├── engine/
│   │   ├── __init__.py
│   │   └── riskengine.py              # ML engine: XGBoost, IsolationForest, feature engineering
│   ├── services/
│   │   ├── __init__.py
│   │   └── prediction_service.py      # Model training orchestration, prediction pipeline
│   └── utils/
│       ├── __init__.py
│       └── file_utils.py              # CSV/Excel file parsing utilities
├── data/                              # Training & demo datasets (gitignored)
│   ├── historical_data.csv            # Training dataset (~54,000 rows)
│   └── demo_container_data.csv        # Demo dataset (~750 rows)
└── frontend/
    ├── package.json                   # Node.js dependencies and scripts
    ├── vite.config.js                 # Vite configuration with API proxy
    ├── eslint.config.js               # ESLint configuration
    ├── index.html                     # HTML entry point
    ├── public/
    │   └── logo.svg                   # App favicon / logo
    └── src/
        ├── main.jsx                   # React entry point
        ├── App.jsx                    # Root component with routing
        ├── App.css                    # Global styles & CSS variables
        ├── index.css                  # Base styles & theme overrides
        ├── context/
        │   ├── AppContext.jsx         # Global state (metrics, predictions, alerts)
        │   └── ThemeContext.jsx        # Dark/light theme provider
        ├── components/
        │   ├── AnimatedContainer.jsx  # 3D animated container visual
        │   ├── DetailPanel.jsx        # Container detail slide-out panel
        │   ├── GlassCard.jsx          # Reusable glass-morphism card
        │   ├── MaritimeBanner.jsx     # Maritime-themed banner
        │   ├── RiskBadge.jsx          # Risk level badge (Critical/Low)
        │   ├── Sidebar.jsx            # Navigation sidebar
        │   ├── StatCard.jsx           # Animated statistics card
        │   ├── TopNavbar.jsx          # Top navigation bar with theme toggle
        │   └── WorldMap.jsx           # Interactive world map
        └── pages/
            ├── Home.jsx               # Landing page with hero section
            ├── Dashboard.jsx          # Overview dashboard with summary cards
            ├── Analytics.jsx          # Charts, metrics, anomaly explanations
            ├── Alerts.jsx             # Critical alerts with anomaly breakdown
            ├── Results.jsx            # Prediction results table
            ├── Upload.jsx             # File upload with drag & drop
            └── SimulateRisk.jsx       # Single container risk simulation
```

---

## Pages & Features

### Home
Landing page with animated hero section, feature highlights, and a 3D animated shipping container visual.

### Dashboard
Overview of the latest analysis results:
- Total containers scanned, critical detections, anomaly count
- Risk distribution pie chart
- Top flagged containers list
- Shows a welcome state with upload CTA before any data is analyzed

### Upload
Drag-and-drop or click-to-upload interface supporting CSV and Excel files. Includes a "Download Sample" button for reference data format.

### Results
Sortable, searchable table of all prediction results with:
- Container ID, origin/destination, risk score, classification
- Color-coded risk badges (Critical = red, Low = green)
- Downloadable as CSV

### Analytics
Advanced analytics dashboard with:
- Model performance metrics (accuracy, precision, recall, F1)
- Confusion matrix heatmap
- ROC curve and PR curve
- Risk score distribution histogram
- Importer anomaly scatter plot
- Origin country risk breakdown
- **"How Anomaly Detection Works"** — educational section explaining all 5 anomaly types

### Alerts
Focused view of critical (high-risk) containers:
- **Anomaly Type Breakdown** — summary card showing counts per anomaly type (Weight, Value, Importer, ML, Dwell)
- Per-alert colored tags indicating which anomaly types were triggered
- Detailed multi-reason explanations with actual values

### Simulate Risk
Interactive form to test a single container:
- Input container details (origin, destination, weight, value, etc.)
- Get instant risk prediction with score and explanation
- Visual risk gauge

---

## Theme System

The application supports **dark** and **light** themes:

- Toggle via the Sun/Moon button in the top navigation bar
- Theme preference is saved to `localStorage` (key: `sc-theme`)
- Defaults to dark theme
- All colors use CSS custom properties (`var(--bg-primary)`, `var(--text-primary)`, etc.)
- Theme is applied via `data-theme` attribute on the `<html>` element

---

## License

This project was built for the Hackamined hackathon.
