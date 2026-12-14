"""U-Net vegetation segmentation: model loading, preprocessing and prediction."""

import base64
import io
import os
import time
from pathlib import Path

import numpy as np
import segmentation_models_pytorch as smp
import torch
from PIL import Image, ImageOps

MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "best_unet_resnet34_v3.pth"
MODEL_VERSION = "v3"
INPUT_SIZE = 512
EMERALD = (0, 220, 90)
OVERLAY_ALPHA = 0.45
JPEG_QUALITY = 88

_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)

RECOMMENDATIONS = {
    "High": "Critical greening deficit. Prioritise this block for plantation: street trees, "
    "pocket parks and green roofs.",
    "Medium": "Partial green cover. Plan targeted infill planting along roads, compound edges "
    "and vacant plots, and protect existing canopy.",
    "Low": "Healthy green cover. Focus on conserving and maintaining the existing vegetation.",
}


def priority_for(green_pct: float) -> str:
    if green_pct < 25.0:
        return "High"
    if green_pct <= 55.0:
        return "Medium"
    return "Low"


def preprocess(image: Image.Image) -> tuple[Image.Image, torch.Tensor]:
    """Return the 512x512 center-cropped RGB image and its normalised 1x3x512x512 tensor."""
    image = ImageOps.exif_transpose(image).convert("RGB")
    w, h = image.size
    side = min(w, h)
    left, top = (w - side) // 2, (h - side) // 2
    square = image.crop((left, top, left + side, top + side)).resize(
        (INPUT_SIZE, INPUT_SIZE), Image.Resampling.BILINEAR
    )
    arr = (np.asarray(square, dtype=np.float32) / 255.0 - _MEAN) / _STD
    tensor = torch.from_numpy(arr.transpose(2, 0, 1).copy()).unsqueeze(0)
    return square, tensor


def _b64(image: Image.Image, fmt: str, **options) -> str:
    buffer = io.BytesIO()
    image.save(buffer, format=fmt, optimize=True, **options)
    return base64.b64encode(buffer.getvalue()).decode("ascii")


class GreeneryModel:
    def __init__(self, model_path: Path = MODEL_PATH) -> None:
        # On ZeroGPU, torch reports CUDA although a GPU only exists inside @spaces.GPU calls.
        use_cuda = torch.cuda.is_available() and not os.getenv("SPACES_ZERO_GPU")
        self.device = torch.device("cuda" if use_cuda else "cpu")
        model = smp.Unet(encoder_name="resnet34", encoder_weights=None, in_channels=3, classes=1)
        state_dict = torch.load(model_path, map_location="cpu", weights_only=True)
        model.load_state_dict(state_dict, strict=True)
        self.model = model.to(self.device).eval()

    @torch.inference_mode()
    def predict_mask(self, tensor: torch.Tensor) -> np.ndarray:
        """Boolean HxW vegetation mask for a preprocessed 1x3xHxW tensor."""
        logits = self.model(tensor.to(self.device))
        return (torch.sigmoid(logits) > 0.5)[0, 0].cpu().numpy()

    def predict(self, image: Image.Image) -> dict:
        square, tensor = preprocess(image)

        start = time.perf_counter()
        mask = self.predict_mask(tensor)
        elapsed_ms = (time.perf_counter() - start) * 1000

        green_pct = round(float(mask.mean()) * 100, 2)
        priority = priority_for(green_pct)

        base = np.asarray(square, dtype=np.float32)
        overlay = base.copy()
        overlay[mask] = (1 - OVERLAY_ALPHA) * base[mask] + OVERLAY_ALPHA * np.array(
            EMERALD, dtype=np.float32
        )

        rgba = np.zeros((*mask.shape, 4), dtype=np.uint8)
        rgba[mask] = (*EMERALD, 255)

        return {
            "green_pct": green_pct,
            "non_green_pct": round(100 - green_pct, 2),
            "priority": priority,
            "recommendation": RECOMMENDATIONS[priority],
            "inference_time_ms": round(elapsed_ms, 2),
            "original_image_b64": _b64(square, "JPEG", quality=JPEG_QUALITY),
            "overlay_image_b64": _b64(
                Image.fromarray(overlay.round().astype(np.uint8)), "JPEG", quality=JPEG_QUALITY
            ),
            "mask_image_b64": _b64(Image.fromarray(rgba), "PNG"),
        }
