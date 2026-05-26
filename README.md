# 🚓 Predictive Intelligence Command Dashboard

An advanced, AI-driven predictive policing and threat analysis dashboard built for the Smart India Hackathon (SIH). This system leverages Deep Spatial Bounding via XGBoost and a modern "Liquid Glass" React interface to analyze, map, and forecast spatial risk probabilities with extreme precision.

## 🌟 Key Features

* **Deep Spatial ML Architecture:** Replaces standard interpolation with a high-depth (`max_depth=20`) XGBoost classification model to map micro-locations and specific high-risk block zones.
* **Liquid UI & Glassmorphism:** A fully responsive, modern frontend built with React and CSS Grid, utilizing fluid proportions instead of fixed pixels for a seamless command center experience.
* **Real-Time Threat Analysis:** Processes temporal and spatial parameters (District, Area Type, Hour, Payday/Weekend indicators) to output a calibrated Risk Confidence score.
* **Offline Fallback Mode:** Engineered for reliability; if the backend API goes dark, the frontend automatically switches to an internal heuristic simulation to ensure continuous operational uptime.

## 🛠️ Technology Stack

**Frontend:**
* React 18 (Vite)
* React Router DOM (Routing)
* Recharts (Data Visualization)
* Liquid CSS (Glassmorphism, Fluid Variables)

**Backend & Machine Learning:**
* Python 3
* XGBoost (High-Depth Classification)
* Scikit-Learn (Data Splitting & Metrics)
* Pandas & Imbalanced-Learn

## 🚀 Getting Started

### 1. Frontend Setup
Navigate to the frontend directory and install the node dependencies:
```bash
npm install
npm install react-router-dom recharts