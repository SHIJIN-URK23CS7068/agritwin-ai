import { useState } from 'react'
import { Sprout, Droplets, BarChart3 } from 'lucide-react'
import { api } from '../api/client'

const TABS = [
  { id: 'crop', label: 'Crop', icon: Sprout },
  { id: 'irrigation', label: 'Irrigation', icon: Droplets },
  { id: 'yield', label: 'Yield', icon: BarChart3 },
]

function Field({ label, ...props }) {
  return (
    <label className="text-xs text-gray-400 flex flex-col gap-1">
      {label}
      <input
        {...props}
        className="px-2 py-1.5 rounded-lg border border-white/10 bg-white/5 text-sm text-gray-100"
      />
    </label>
  )
}

export default function RecommendationTools({ farmId }) {
  const [tab, setTab] = useState('crop')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [cropForm, setCropForm] = useState({ nitrogen: 90, phosphorus: 45, potassium: 45, temperature_c: 26, humidity_pct: 75, soil_ph: 6.5, rainfall_mm: 150 })
  const [irrigationForm, setIrrigationForm] = useState({ soil_moisture_pct: 30, soil_temperature_c: 28, air_temperature_c: 32, humidity_pct: 50, rainfall_mm: 0, crop_growth_stage: 'vegetative' })
  const [yieldForm, setYieldForm] = useState({ crop: 'rice', area_hectares: 1, soil_ph: 6.5, avg_temperature_c: 26, total_rainfall_mm: 150, fertilizer_kg_per_hectare: 100 })

  async function submit(e) {
    e.preventDefault()
    setError('')
    setResult(null)
    setSubmitting(true)
    try {
      if (tab === 'crop') setResult(await api.recommendCrop(farmId, numify(cropForm)))
      if (tab === 'irrigation') setResult(await api.recommendIrrigation(farmId, numify(irrigationForm, ['crop_growth_stage'])))
      if (tab === 'yield') setResult(await api.predictYield(farmId, numify(yieldForm, ['crop'])))
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function numify(obj, skip = []) {
    const out = {}
    for (const [k, v] of Object.entries(obj)) out[k] = skip.includes(k) ? v : parseFloat(v)
    return out
  }

  return (
    <div className="glass-card rounded-xl p-4">
      <div className="flex gap-2 mb-3">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => {
              setTab(id)
              setResult(null)
              setError('')
            }}
            className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-full transition-colors ${
              tab === id ? 'bg-gradient-to-r from-primary to-secondary text-white' : 'bg-white/5 text-gray-400'
            }`}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="grid grid-cols-2 gap-2">
        {tab === 'crop' && (
          <>
            <Field label="Nitrogen (N)" type="number" value={cropForm.nitrogen} onChange={(e) => setCropForm((f) => ({ ...f, nitrogen: e.target.value }))} />
            <Field label="Phosphorus (P)" type="number" value={cropForm.phosphorus} onChange={(e) => setCropForm((f) => ({ ...f, phosphorus: e.target.value }))} />
            <Field label="Potassium (K)" type="number" value={cropForm.potassium} onChange={(e) => setCropForm((f) => ({ ...f, potassium: e.target.value }))} />
            <Field label="Temperature C" type="number" value={cropForm.temperature_c} onChange={(e) => setCropForm((f) => ({ ...f, temperature_c: e.target.value }))} />
            <Field label="Humidity %" type="number" value={cropForm.humidity_pct} onChange={(e) => setCropForm((f) => ({ ...f, humidity_pct: e.target.value }))} />
            <Field label="Soil pH" type="number" step="0.1" value={cropForm.soil_ph} onChange={(e) => setCropForm((f) => ({ ...f, soil_ph: e.target.value }))} />
            <Field label="Rainfall mm" type="number" value={cropForm.rainfall_mm} onChange={(e) => setCropForm((f) => ({ ...f, rainfall_mm: e.target.value }))} />
          </>
        )}
        {tab === 'irrigation' && (
          <>
            <Field label="Soil Moisture %" type="number" value={irrigationForm.soil_moisture_pct} onChange={(e) => setIrrigationForm((f) => ({ ...f, soil_moisture_pct: e.target.value }))} />
            <Field label="Soil Temp C" type="number" value={irrigationForm.soil_temperature_c} onChange={(e) => setIrrigationForm((f) => ({ ...f, soil_temperature_c: e.target.value }))} />
            <Field label="Air Temp C" type="number" value={irrigationForm.air_temperature_c} onChange={(e) => setIrrigationForm((f) => ({ ...f, air_temperature_c: e.target.value }))} />
            <Field label="Humidity %" type="number" value={irrigationForm.humidity_pct} onChange={(e) => setIrrigationForm((f) => ({ ...f, humidity_pct: e.target.value }))} />
            <Field label="Rainfall mm" type="number" value={irrigationForm.rainfall_mm} onChange={(e) => setIrrigationForm((f) => ({ ...f, rainfall_mm: e.target.value }))} />
            <label className="text-xs text-gray-400 flex flex-col gap-1">
              Growth stage
              <select
                value={irrigationForm.crop_growth_stage}
                onChange={(e) => setIrrigationForm((f) => ({ ...f, crop_growth_stage: e.target.value }))}
                className="px-2 py-1.5 rounded-lg border border-white/10 bg-white/5 text-gray-100 text-sm"
              >
                {['seedling', 'vegetative', 'flowering', 'maturing'].map((s) => (
                  <option key={s} value={s} className="bg-panel">{s}</option>
                ))}
              </select>
            </label>
          </>
        )}
        {tab === 'yield' && (
          <>
            <label className="text-xs text-gray-400 flex flex-col gap-1">
              Crop
              <select
                value={yieldForm.crop}
                onChange={(e) => setYieldForm((f) => ({ ...f, crop: e.target.value }))}
                className="px-2 py-1.5 rounded-lg border border-white/10 bg-white/5 text-gray-100 text-sm"
              >
                {['rice', 'wheat', 'maize', 'cotton', 'sugarcane', 'groundnut', 'chickpea', 'mustard', 'banana', 'coconut'].map((c) => (
                  <option key={c} value={c} className="bg-panel">{c}</option>
                ))}
              </select>
            </label>
            <Field label="Area (ha)" type="number" value={yieldForm.area_hectares} onChange={(e) => setYieldForm((f) => ({ ...f, area_hectares: e.target.value }))} />
            <Field label="Soil pH" type="number" step="0.1" value={yieldForm.soil_ph} onChange={(e) => setYieldForm((f) => ({ ...f, soil_ph: e.target.value }))} />
            <Field label="Avg Temp C" type="number" value={yieldForm.avg_temperature_c} onChange={(e) => setYieldForm((f) => ({ ...f, avg_temperature_c: e.target.value }))} />
            <Field label="Total Rainfall mm" type="number" value={yieldForm.total_rainfall_mm} onChange={(e) => setYieldForm((f) => ({ ...f, total_rainfall_mm: e.target.value }))} />
            <Field label="Fertilizer kg/ha" type="number" value={yieldForm.fertilizer_kg_per_hectare} onChange={(e) => setYieldForm((f) => ({ ...f, fertilizer_kg_per_hectare: e.target.value }))} />
          </>
        )}
        <button type="submit" disabled={submitting} className="col-span-2 mt-1 bg-gradient-to-r from-primary to-secondary text-white py-2 rounded-lg text-sm font-medium disabled:opacity-50">
          {submitting ? 'Predicting...' : 'Get Recommendation'}
        </button>
      </form>

      {error && <p className="text-sm text-danger mt-2">{error}</p>}

      {result && tab === 'crop' && (
        <div className="mt-3 text-sm">
          <p className="font-medium text-gray-100">Recommended: {result.recommended_crop} ({result.confidence_pct}%)</p>
          <ul className="text-gray-400 mt-1">
            {result.top3.map((c) => (
              <li key={c.crop}>{c.crop}: {c.confidence_pct}%</li>
            ))}
          </ul>
        </div>
      )}
      {result && tab === 'irrigation' && (
        <div className="mt-3 text-sm">
          <p className="font-medium text-gray-100">{result.irrigation_needed ? 'Irrigation needed' : 'No irrigation needed'}</p>
          <p className="text-gray-400">{result.recommended_liters_per_sqm} L/sqm -- {result.reason}</p>
        </div>
      )}
      {result && tab === 'yield' && (
        <div className="mt-3 text-sm">
          <p className="font-medium text-gray-100">{result.predicted_yield_tonnes_per_hectare} t/ha</p>
          <p className="text-gray-400">Total: {result.predicted_total_tonnes} tonnes</p>
        </div>
      )}
    </div>
  )
}
