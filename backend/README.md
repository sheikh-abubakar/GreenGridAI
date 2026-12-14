---
title: GreenGridAI API
emoji: 🌳
colorFrom: green
colorTo: blue
sdk: gradio
sdk_version: 6.33.0
python_version: "3.12"
app_file: app.py
---

# GreenGridAI API

FastAPI backend for urban greenery and plantation priority analysis.

- `GET /api/health`
- `GET /api/summary`
- `GET /api/zones`
- `POST /api/predict`

Set the `ALLOWED_ORIGINS` variable in the Space settings (comma-separated) to restrict
which websites may call the API. By default any origin is allowed.
