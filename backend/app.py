"""Hugging Face Spaces (Gradio SDK) entry point: the FastAPI API plus a status page at "/".

This file sits next to the `app/` package. `import app.main` resolves to the package,
because Python prefers a package over a module of the same name.
"""

# `spaces` must be imported before torch. It is preinstalled on Spaces and absent locally.
try:
    import spaces
except ImportError:
    spaces = None

import gradio as gr
import uvicorn

from app.main import app

if spaces:

    @spaces.GPU
    def _zerogpu_placeholder():
        """Never called. ZeroGPU rejects a Space that has no @spaces.GPU function."""
        pass

with gr.Blocks(title="GreenGridAI API") as demo:
    gr.Markdown(
        """
        # GreenGridAI API

        The API is running. Inference runs on CPU.

        - [`GET /api/health`](/api/health)
        - [`GET /api/summary`](/api/summary)
        - [`GET /api/zones`](/api/zones)
        - `POST /api/predict` (multipart image upload, field name `file`)

        [Interactive API docs](/docs)
        """
    )

# Mounted last, so the /api/* routes and /docs registered above keep priority.
# Server-side rendering needs a separate Node server, which a mounted app doesn't use.
app = gr.mount_gradio_app(app, demo, path="/", ssr_mode=False)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=7860)
