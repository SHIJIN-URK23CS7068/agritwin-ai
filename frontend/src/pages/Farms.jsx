import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Plus, Trash2 } from 'lucide-react'
import { api } from '../api/client'

export default function Farms() {
  const [farms, setFarms] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', latitude: '', longitude: '', area_hectares: 1, soil_type: 'loam' })
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    api
      .listFarms()
      .then(setFarms)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    try {
      await api.createFarm({
        ...form,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        area_hectares: parseFloat(form.area_hectares),
      })
      setShowForm(false)
      setForm({ name: '', latitude: '', longitude: '', area_hectares: 1, soil_type: 'loam' })
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(farmId) {
    if (!confirm('Delete this farm and all its data?')) return
    await api.deleteFarm(farmId)
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gradient">Your Farms</h1>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1.5 bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-lg text-sm font-medium glow-emerald"
        >
          <Plus size={16} /> Add Farm
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleCreate}
            className="mb-6 glass-card rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-hidden"
          >
            {error && <p className="text-danger text-sm sm:col-span-2">{error}</p>}
            <input
              placeholder="Farm name"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500"
            />
            <select
              value={form.soil_type}
              onChange={(e) => setForm((f) => ({ ...f, soil_type: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-100"
            >
              {['loam', 'clay', 'sandy', 'silt', 'black soil', 'red soil'].map((s) => (
                <option key={s} value={s} className="bg-panel">
                  {s}
                </option>
              ))}
            </select>
            <input
              placeholder="Latitude"
              type="number"
              step="any"
              required
              value={form.latitude}
              onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500"
            />
            <input
              placeholder="Longitude"
              type="number"
              step="any"
              required
              value={form.longitude}
              onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500"
            />
            <input
              placeholder="Area (hectares)"
              type="number"
              step="any"
              value={form.area_hectares}
              onChange={(e) => setForm((f) => ({ ...f, area_hectares: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-100 placeholder:text-gray-500"
            />
            <button type="submit" className="sm:col-span-2 bg-gradient-to-r from-primary to-secondary text-white py-2 rounded-lg font-medium">
              Create Farm
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? (
        <p className="text-gray-400">Loading farms...</p>
      ) : farms.length === 0 ? (
        <p className="text-gray-400">No farms yet -- add one to get started.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {farms.map((farm, i) => (
            <motion.div
              key={farm.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className="glass-card rounded-xl p-5 hover:glow-emerald transition-shadow"
            >
              <div className="flex items-start justify-between">
                <Link to={`/app/farms/${farm.id}`} className="font-semibold text-lg hover:text-primary text-gray-100">
                  {farm.name}
                </Link>
                <button onClick={() => handleDelete(farm.id)} className="text-gray-500 hover:text-danger">
                  <Trash2 size={16} />
                </button>
              </div>
              <p className="text-sm text-gray-400 flex items-center gap-1 mt-1">
                <MapPin size={14} /> {farm.latitude.toFixed(3)}, {farm.longitude.toFixed(3)}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {farm.area_hectares} ha &middot; {farm.soil_type}
              </p>
              <Link
                to={`/app/farms/${farm.id}`}
                className="inline-block mt-3 text-sm font-medium text-secondary hover:underline"
              >
                Open Dashboard &rarr;
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
