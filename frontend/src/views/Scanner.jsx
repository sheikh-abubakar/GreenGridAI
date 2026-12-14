import { motion } from 'framer-motion'
import { Download, Info, RefreshCw, Timer, TriangleAlert, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { predict } from '../api.js'
import CountUp from '../components/CountUp.jsx'
import PriorityBadge from '../components/PriorityBadge.jsx'
import ResultViewer from '../components/ResultViewer.jsx'
import { downloadAsPng, toModelInput } from '../lib/image.js'

const MAX_BYTES = 25 * 1024 * 1024
const MIN_SCAN_MS = 600 // keeps the scan animation from flashing by
const SLOW_AFTER_MS = 5000
const TIMEOUT_MS = 45000

export default function Scanner() {
  const [preview, setPreview] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [slow, setSlow] = useState(false)
  const [retryFile, setRetryFile] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)
  const requestRef = useRef(null)

  useEffect(() => () => requestRef.current?.abort(), [])
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  const scan = async (file) => {
    if (!file) return
    setRetryFile(null)
    if (!['image/png', 'image/jpeg'].includes(file.type)) return setError('Please choose a PNG or JPG image.')
    if (file.size > MAX_BYTES) return setError('That image is larger than 25 MB.')

    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setError(null)
    setRetryFile(null)
    setResult(null)
    setSlow(false)
    setPreview(URL.createObjectURL(file))
    setScanning(true)

    // A newer scan aborts this one too, so remember which abort was the timeout.
    let timedOut = false
    const slowTimer = setTimeout(() => !controller.signal.aborted && setSlow(true), SLOW_AFTER_MS)
    const timeout = setTimeout(() => {
      if (controller.signal.aborted) return
      timedOut = true
      controller.abort()
    }, TIMEOUT_MS)

    try {
      const [data] = await Promise.all([
        toModelInput(file).then((input) => predict(input, controller.signal)),
        new Promise((resolve) => setTimeout(resolve, MIN_SCAN_MS)),
      ])
      if (!controller.signal.aborted) setResult(data)
    } catch (err) {
      if (timedOut) {
        setError(`No response after ${TIMEOUT_MS / 1000} seconds. The AI server may still be waking up.`)
        setRetryFile(file)
      } else if (!controller.signal.aborted) {
        setError(err.message)
        setRetryFile(file)
      }
    } finally {
      clearTimeout(slowTimer)
      clearTimeout(timeout)
      if (requestRef.current === controller) setScanning(false)
    }
  }

  const onDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    scan(event.dataTransfer.files[0])
  }

  return (
    <div
      className="space-y-4"
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget) && setDragging(false)}
      onDrop={onDrop}
    >
      <p className="flex items-start gap-2 rounded-xl border border-cyan-300/25 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-100">
        <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
        For best accuracy, upload a Google Maps Satellite View screenshot with Labels OFF at 50m–100m zoom.
      </p>

      <button
        type="button"
        onClick={() => inputRef.current.click()}
        className={`glass flex w-full flex-col items-center gap-2 border-2 border-dashed px-4 transition ${
          preview ? 'py-4' : 'py-16'
        } ${dragging ? 'border-emerald-400 bg-emerald-500/10' : 'hover:border-emerald-400/50'}`}
      >
        <Upload className="text-emerald-400" aria-hidden />
        <span className="font-medium">
          {preview ? 'Scan another image' : 'Drag and drop a satellite screenshot, or click to browse'}
        </span>
        <span className="text-xs text-slate-400">PNG or JPG, up to 25 MB. The centre square is analysed.</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={(event) => {
          scan(event.target.files[0])
          event.target.value = ''
        }}
      />

      {error && (
        <p className="flex items-center gap-2 rounded-xl border border-high/40 bg-high/10 px-4 py-3 text-sm" role="alert">
          <TriangleAlert size={16} className="shrink-0 text-high" aria-hidden /> {error}
          {retryFile && (
            <button
              type="button"
              onClick={() => scan(retryFile)}
              className="ml-auto flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 font-semibold text-emerald-950"
            >
              <RefreshCw size={14} aria-hidden /> Retry
            </button>
          )}
        </p>
      )}

      {scanning && (
        <div className="mx-auto max-w-lg" role="status">
          <div className="relative aspect-square overflow-hidden rounded-xl border border-emerald-400/40">
            {/* object-cover in a square matches the backend's centre crop */}
            <img src={preview} alt="Uploaded tile being scanned" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(rgb(16_185_129/0.14)_1px,transparent_1px),linear-gradient(90deg,rgb(16_185_129/0.14)_1px,transparent_1px)] bg-[size:32px_32px]" />
            <div className="scan-line absolute inset-x-0 h-0.5 bg-emerald-300 shadow-[0_0_30px_12px_rgb(16_185_129/0.55)]" />
          </div>
          <p className="mt-3 animate-pulse text-center font-mono text-sm text-emerald-300">
            {slow ? 'Waking up AI server & running inference...' : 'Running U-Net ResNet34 v3 Inference...'}
          </p>
        </div>
      )}

      {result && (
        <motion.div
          className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="glass p-4">
            <ResultViewer result={result} />
          </div>
          <div className="glass p-5">
            <p className="text-xs tracking-widest text-slate-400 uppercase">Scan result</p>
            <div className="mt-3 flex items-end gap-6">
              <p>
                <span className="block text-4xl font-bold text-emerald-300">
                  <CountUp value={result.green_pct} decimals={2} suffix="%" />
                </span>
                <span className="text-sm text-slate-400">green cover</span>
              </p>
              <p>
                <span className="block text-2xl font-semibold text-slate-300">
                  <CountUp value={result.non_green_pct} decimals={2} suffix="%" />
                </span>
                <span className="text-sm text-slate-400">non-green</span>
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className="text-slate-400">Plantation priority</span>
              <PriorityBadge priority={result.priority} />
            </div>
            <p className="mt-3 text-sm text-slate-300">{result.recommendation}</p>
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <Timer size={13} aria-hidden /> Inference time: {result.inference_time_ms.toFixed(0)} ms
            </p>
            <button
              type="button"
              onClick={() =>
                downloadAsPng(result.overlay_image_b64, 'greengridai-overlay.png').catch((err) => setError(err.message))
              }
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 hover:bg-emerald-400"
            >
              <Download size={16} aria-hidden /> Download Overlay PNG
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
