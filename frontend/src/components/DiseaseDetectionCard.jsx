import { useState } from 'react'
import { Bug, Upload } from 'lucide-react'
import { api } from '../api/client'

const SEVERITY_COLOR = {
  none: 'text-primary',
  mild: 'text-secondary',
  moderate: 'text-accent',
  severe: 'text-danger',
  unknown: 'text-gray-400',
}

export default function DiseaseDetectionCard({ farmId }) {
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)

  async function analyze(file) {
    if (!file) return
    setError('')
    setResult(null)
    setPreview(URL.createObjectURL(file))
    setLoading(true)
    try {
      const res = await api.detectDisease(farmId, file)
      setResult(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    analyze(e.dataTransfer.files?.[0])
  }

  return (
    <div className="glass-card rounded-xl p-4">
      <h2 className="font-semibold flex items-center gap-2 mb-3 text-gray-100">
        <Bug size={16} className="text-accent" /> Disease Detection
      </h2>
      <label
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`flex items-center gap-2 justify-center border-2 border-dashed rounded-lg p-4 cursor-pointer text-sm transition-colors ${
          dragOver ? 'border-primary bg-primary/10 text-primary' : 'border-white/15 hover:border-primary text-gray-400'
        }`}
      >
        <Upload size={16} />
        Drag & drop or click to upload a leaf photo
        <input type="file" accept="image/*" className="hidden" onChange={(e) => analyze(e.target.files?.[0])} />
      </label>

      {preview && <img src={preview} alt="Uploaded leaf" className="mt-3 max-h-40 rounded-lg mx-auto" />}
      {loading && <p className="text-sm text-gray-400 mt-2">Analyzing...</p>}
      {error && <p className="text-sm text-danger mt-2">{error}</p>}

      {result && (
        <div className="mt-3 text-sm space-y-1">
          <p className="text-gray-200">
            <span className="font-medium">{result.disease_name}</span> --{' '}
            {result.confidence_pct}% confidence
          </p>
          <p className={SEVERITY_COLOR[result.severity] || 'text-gray-400'}>Severity: {result.severity}</p>
          <p className="text-gray-400">
            <span className="font-medium text-gray-300">Treatment:</span> {result.recommended_treatment}
          </p>
          <p className="text-gray-400">
            <span className="font-medium text-gray-300">Prevention:</span> {result.prevention_tips}
          </p>
        </div>
      )}
    </div>
  )
}
