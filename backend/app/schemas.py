"""Pydantic response models and the priority type shared across the API."""

from typing import Literal

from pydantic import BaseModel

Priority = Literal["High", "Medium", "Low"]


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    device: Literal["cpu", "cuda"]
    model_loaded: bool
    model_version: str
    zones_loaded: bool


class PriorityCounts(BaseModel):
    High: int
    Medium: int
    Low: int


class GridExtent(BaseModel):
    max_row: int
    max_col: int


class SummaryResponse(BaseModel):
    total_blocks: int
    avg_green_pct: float
    priority_counts: PriorityCounts
    grid: GridExtent


class Zone(BaseModel):
    tile_id: str
    file: str
    row: int
    col: int
    bbox: list[int]
    green_pct: float  # same value as unet_green_pct, which the priority is based on
    priority: Priority
    is_water: bool
    cloud_ratio: float
    mean_std: float
    edge_strength: float
    exg_green_pct: float
    refined_green_pct: float
    v2_green_pct: float
    unet_green_pct: float


class PredictResponse(BaseModel):
    green_pct: float
    non_green_pct: float
    priority: Priority
    recommendation: str
    inference_time_ms: float
    original_image_b64: str
    overlay_image_b64: str
    mask_image_b64: str
