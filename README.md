<div align="center">

<!-- Animated Deep-Space Header Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:050811,50:064e3b,100:10b981&height=210&section=header&text=GreenGridAI&fontSize=72&fontColor=ecfdf5&animation=fadeIn&fontAlignY=38&desc=Orbital%20Urban%20Greenery%20%26%20Plantation%20Priority%20Intelligence&descAlignY=60&descSize=18" width="100%" />

<!-- Animated Typing Subtitle -->
<a href="https://green-grid-ai-ten.vercel.app/">
  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=20&duration=3000&pause=1000&color=10B981&center=true&vCenter=true&width=700&lines=Space-to-Earth+3D+Geospatial+AI+Dashboard;U-Net+%2B+ResNet34+Semantic+Vegetation+Segmentation;93.50%25+IoU+%7C+96.64%25+F1-Score+%7C+Cross-City+Inference;Live+Satellite+Scanner+%26+Urban+Plantation+Prioritization" alt="Typing SVG" />
</a>

<br/>

<!-- Live Links & Tech Badges -->
[![Live Demo](https://img.shields.io/badge/🚀_Live_App-Vercel-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://green-grid-ai-ten.vercel.app/)
[![API Status](https://img.shields.io/badge/⚡_Live_API-Hugging_Face_Spaces-f59e0b?style=for-the-badge&logo=huggingface&logoColor=white)](https://muhammad-abubakar-greengridai-api.hf.space/api/health)
[![PyTorch](https://img.shields.io/badge/PyTorch-ResNet34_U--Net-ee4c2c?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React_18-Vite_+_Tailwind-38bdf8?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)

</div>

---

## 🌍 Overview

**GreenGridAI** is a full-stack geospatial deep learning platform built to quantify urban tree canopy coverage from satellite imagery and identify high-priority zones for urban reforestation.

Featuring a cinematic **"Space-to-Earth" 3D WebGL Globe** interface, the platform bridges city-scale pre-computed analytics (**1,779 urban blocks in Kozhikode**) with a **real-time cross-city AI satellite scanner** powered by a custom-trained, haze-invariant **U-Net (ResNet34)** segmentation model.

> **Live Application:** [https://green-grid-ai-ten.vercel.app/](https://green-grid-ai-ten.vercel.app/)  
> **Live Inference API:** [https://muhammad-abubakar-greengridai-api.hf.space/api/health](https://muhammad-abubakar-greengridai-api.hf.space/api/health)

---

## ✨ Key Features

| Module | Capabilities |
| :--- | :--- |
| **🛰️ Space-to-Earth 3D Intro** | Interactive WebGL 3D Earth (`cobe`) with orbital markers (Kozhikode & Lahore) and smooth Framer Motion zoom transitions into ground-level analytics. |
| **🗺️ 2.5D/3D City Analytics** | Interactive `70 × 62` urban grid (`1,779` blocks) with **3D Orbital Tilt vs. 2D Top-Down** toggle, animated KPIs, pulsing High-Priority alerts, Recharts distribution graphs, and a filterable/sortable block inspector. |
| **🔍 Live AI Satellite Scanner** | Upload any satellite screenshot (e.g., Lahore, Karachi, or any urban area) for `~0.6s` CPU inference. Includes a radar laser scan animation, **Before/After wipe slider**, dynamic **canopy mask opacity control**, and **Overlay PNG export**. |
| **📊 Model Insights** | Transparent breakdown of the `v1 → v2 → v3` model engineering iterations, architecture specs, and verified test-set performance metrics. |

---

## 📸 Visual Showcase

<div align="center">
  <!-- Agar GIF bana lein to .png ko .gif kar dein -->
  <img src="docs/assets/demo-globe.gif" alt="GreenGridAI 3D Globe" width="380" />
  <br/>
  <sub><i>Interactive Space-to-Earth 3D Orbital Interface</i></sub>
  <br/><br/>
  <img src="docs/assets/kozhikode_priority_map_v2.png" alt="Kozhikode 1,779-Block Plantation Priority Map" width="540" />
  <br/>
  <sub><i>Kozhikode City-Wide Plantation Priority Grid (1,779 Urban Blocks)</i></sub>
</div>

<br/>

| Top 6 High-Priority Blocks (`v2`) | Error Analysis: `v1` vs `v2` Dark-Canopy Fix |
| :---: | :---: |
| <img src="docs/assets/top6_v2_inspection.png" alt="Top 6 High-Priority Blocks" width="360" /> | <img src="docs/assets/dark_trees_v1_vs_v2_recheck.png" alt="v1 vs v2 Dark-Canopy Fix" width="360" /> |

---

## 🧠 Deep Learning Pipeline & Engineering Journey

Rather than stopping at a baseline model, **GreenGridAI** was refined through three empirical iterations to solve real-world remote sensing failure modes (dense dark-tree shadows and cross-city atmospheric haze):

### Model Evolution
1. **`v1` — Baseline U-Net (ResNet34):** Established initial vegetation segmentation on `512×512` satellite tiles.
2. **`v2` — Shadow-Aware Dark-Canopy Fix:** Addressed false negatives on dense, dark-shaded tree canopies. Used to generate the pre-computed **Kozhikode** city-wide analytics (`1,779` blocks: **60.86%** avg green cover | **58 High**, **596 Medium**, **1,125 Low** priority).
3. **`v3` — Haze & Color-Invariant Production Model (`best_unet_resnet34_v3.pth`):** Introduced targeted atmospheric haze and color-jitter augmentations to generalize reliably across unseen cities (verified on **Lahore** satellite imagery). Powers the **Live Satellite Scanner**.

### Verified `v3` Test Metrics

| Metric | Score | Significance |
| :--- | :---: | :--- |
| **IoU (Intersection over Union)** | **93.50%** | High spatial overlap between predicted canopy and ground truth |
| **F1-Score (Dice)** | **96.64%** | Strong balance between canopy detection and false-positive control |
| **Precision** | **98.19%** | Minimal misclassification of non-vegetation urban structures |
| **Recall** | **95.14%** | Captures dense, shadowed, and fragmented urban tree cover |

### Plantation Priority Classification Logic
* 🔴 **High Priority:** `< 25.0%` green cover — Urgent urban heat-island mitigation & plantation required.
* 🟡 **Medium Priority:** `25.0% – 55.0%` green cover — Targeted street-level and park canopy expansion.
* 🟢 **Low Priority:** `> 55.0%` green cover — Healthy canopy; focus on preservation and monitoring.

---

## 🏗️ System Architecture

```mermaid
graph LR
    A[React + Vite + Tailwind<br/>3D Globe & Dashboard<br/>Hosted on Vercel] -->|REST API / Multipart Upload| B[FastAPI + Gradio Mount<br/>Hugging Face Spaces]
    B --> C[U-Net ResNet34 v3<br/>PyTorch Inference Engine]
    B --> D[Pre-Computed Grid JSON<br/>1,779 Kozhikode Blocks]
    C -->|Green %, Priority & Base64 Overlays| A
```

### Tech Stack
* **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Cobe (WebGL 3D Globe), Recharts, Lucide React
* **Backend:** FastAPI, Uvicorn, Gradio (HF Spaces mount), Pillow, NumPy
* **ML / Vision:** PyTorch, `segmentation-models-pytorch` (U-Net + ResNet34 encoder)
* **Deployment:** Vercel (Frontend) + Hugging Face Spaces (Backend API & Model Weights)

---

## 🔌 API Endpoints

Base URL: `https://muhammad-abubakar-greengridai-api.hf.space`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server status, compute device, and model load verification. |
| `GET` | `/api/summary` | Returns aggregate KPIs across all `1,779` urban blocks. |
| `GET` | `/api/zones` | Supports `?priority=High\|Medium\|Low` and `?sort=asc\|desc` filtering. |
| `POST` | `/api/predict` | Accepts `multipart/form-data` image (`file`), runs `512×512` center-crop U-Net inference, and returns `green_pct`, `priority`, `recommendation`, `inference_time_ms`, and base64-encoded `original` and `overlay` JPEGs plus a transparent `mask` PNG. |

---

## 💻 Local Development Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/sheikh-abubakar/GreenGridAI.git](https://github.com/sheikh-abubakar/GreenGridAI.git)
cd GreenGridAI
```

### 2. Backend Setup (FastAPI + PyTorch)
> Place `best_unet_resnet34_v3.pth` inside `backend/models/` before starting.

```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
# Create .env with VITE_API_URL=http://localhost:8000
npm run dev
```

---

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:10b981,50:064e3b,100:050811&height=100&section=footer" width="100%" />
  <p>Built by <b>Muhammad Abubakar</b> • Urban Climate Intelligence & Geospatial AI</p>
</div>
