"""GreenGridAI FastAPI application."""

import json
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

import torch
from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from PIL import Image, UnidentifiedImageError

from .inference import MODEL_VERSION, GreeneryModel
from .schemas import HealthResponse, PredictResponse, Priority, SummaryResponse, Zone

ZONES_PATH = Path(__file__).resolve().parent.parent / "data" / "zones_data_v2.json"
MAX_UPLOAD_BYTES = 25 * 1024 * 1024

logger = logging.getLogger("uvicorn.error")

DEFAULT_ORIGINS = "http://localhost:5173,http://localhost:3000,*"


def allowed_origins() -> list[str]:
    """Origins from ALLOWED_ORIGINS (comma-separated); any "*" entry allows every origin."""
    raw = os.getenv("ALLOWED_ORIGINS") or DEFAULT_ORIGINS
    # Browsers send origins without a trailing slash, so strip one if it was pasted in.
    origins = [o.strip().rstrip("/") for o in raw.split(",") if o.strip()]
    return ["*"] if "*" in origins else origins


def load_zones(path: Path = ZONES_PATH) -> list[dict]:
    with path.open(encoding="utf-8") as fh:
        blocks = json.load(fh)["blocks"]
    return [{**block, "green_pct": block["unet_green_pct"]} for block in blocks]


@asynccontextmanager
async def lifespan(app: FastAPI):
    # A failed load is reported by /api/health instead of stopping the server.
    app.state.model = None
    app.state.zones = None
    try:
        app.state.model = GreeneryModel()
        logger.info("Loaded %s U-Net on %s", MODEL_VERSION, app.state.model.device)
    except Exception:
        logger.exception("Model failed to load")
    try:
        app.state.zones = load_zones()
        logger.info("Loaded %d zone blocks", len(app.state.zones))
    except Exception:
        logger.exception("Zone data failed to load")
    yield


app = FastAPI(title="GreenGridAI API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins(),
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1024)


def _zones(request: Request) -> list[dict]:
    if request.app.state.zones is None:
        raise HTTPException(503, "Zone data is not loaded")
    return request.app.state.zones


@app.get("/api/health", response_model=HealthResponse)
def health(request: Request):
    model = request.app.state.model
    zones_loaded = request.app.state.zones is not None
    return {
        "status": "ok" if model is not None and zones_loaded else "degraded",
        "device": model.device.type if model else ("cuda" if torch.cuda.is_available() else "cpu"),
        "model_loaded": model is not None,
        "model_version": MODEL_VERSION,
        "zones_loaded": zones_loaded,
    }


@app.get("/api/summary", response_model=SummaryResponse)
def summary(request: Request):
    zones = _zones(request)
    counts = {"High": 0, "Medium": 0, "Low": 0}
    for zone in zones:
        counts[zone["priority"]] += 1
    return {
        "total_blocks": len(zones),
        "avg_green_pct": round(sum(z["green_pct"] for z in zones) / len(zones), 2) if zones else 0.0,
        "priority_counts": counts,
        "grid": {
            "max_row": max((z["row"] for z in zones), default=0),
            "max_col": max((z["col"] for z in zones), default=0),
        },
    }


@app.get("/api/zones", response_model=list[Zone])
def list_zones(
    request: Request,
    priority: Priority | None = None,
    sort: Literal["asc", "desc"] | None = None,
):
    zones = _zones(request)
    if priority:
        zones = [z for z in zones if z["priority"] == priority]
    if sort:
        zones = sorted(zones, key=lambda z: z["green_pct"], reverse=sort == "desc")
    return zones


# Plain `def` so that CPU-bound inference runs in a worker thread, not on the event loop.
@app.post("/api/predict", response_model=PredictResponse)
def predict(request: Request, file: UploadFile = File(...)):
    model = request.app.state.model
    if model is None:
        raise HTTPException(503, "Model is not loaded")
    if file.size is not None and file.size > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Image is larger than 25 MB")
    try:
        image = Image.open(file.file)
        image.load()
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError, ValueError):
        raise HTTPException(400, "Uploaded file is not a readable image")
    return model.predict(image)
