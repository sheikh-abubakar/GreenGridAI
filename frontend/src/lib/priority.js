export const PRIORITIES = ['High', 'Medium', 'Low']

// `recommendation` mirrors RECOMMENDATIONS in backend/app/inference.py; keep the two in step.
export const PRIORITY = {
  High: {
    color: '#ef4444',
    range: '< 25% green',
    recommendation:
      'Critical greening deficit. Prioritise this block for plantation: street trees, pocket parks and green roofs.',
  },
  Medium: {
    color: '#f59e0b',
    range: '25–55% green',
    recommendation:
      'Partial green cover. Plan targeted infill planting along roads, compound edges and vacant plots, and protect existing canopy.',
  },
  Low: {
    color: '#10b981',
    range: '> 55% green',
    recommendation: 'Healthy green cover. Focus on conserving and maintaining the existing vegetation.',
  },
}

export const pct = (value) => `${value.toFixed(2)}%`
