import { getZones } from '../api.js'
import { PRIORITIES } from './priority.js'

// A copy of backend/data/zones_data_v2.json, served compressed by the CDN. Keep the two in step.
const STATIC_URL = '/data/zones_data_v2.json'

async function fetchStaticZones() {
  const response = await fetch(STATIC_URL)
  if (!response.ok) throw new Error(`${STATIC_URL} returned ${response.status}`)
  const { blocks } = await response.json()
  return blocks.map((block) => ({ ...block, green_pct: block.unet_green_pct }))
}

// Same figures as GET /api/summary.
function summarise(zones) {
  const counts = Object.fromEntries(PRIORITIES.map((p) => [p, 0]))
  let green = 0
  let maxRow = 0
  let maxCol = 0
  for (const zone of zones) {
    counts[zone.priority] += 1
    green += zone.green_pct
    maxRow = Math.max(maxRow, zone.row)
    maxCol = Math.max(maxCol, zone.col)
  }
  return {
    total_blocks: zones.length,
    avg_green_pct: zones.length ? Math.round((green / zones.length) * 100) / 100 : 0,
    priority_counts: counts,
    grid: { max_row: maxRow, max_col: maxCol },
  }
}

let cache

/** City data, loaded once per page visit. A failed load is not cached, so it can be retried. */
export function loadCityData() {
  cache ??= fetchStaticZones()
    .catch(() => getZones())
    .then((zones) => ({ zones, summary: summarise(zones) }))
    .catch((error) => {
      cache = undefined
      throw error
    })
  return cache
}
