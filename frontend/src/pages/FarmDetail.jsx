import { useCallback, useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Droplets, HeartPulse, Bug, CloudSun, Sprout } from 'lucide-react'
import { api } from '../api/client'
import StatCard from '../components/StatCard'
import SensorHistoryChart from '../components/SensorHistoryChart'
import FarmMap from '../components/FarmMap'
import AlertsPanel from '../components/AlertsPanel'
import ChatWidget from '../components/ChatWidget'
import DiseaseDetectionCard from '../components/DiseaseDetectionCard'
import RecommendationTools from '../components/RecommendationTools'

const REFRESH_INTERVAL_MS = 15000

export default function FarmDetail() {
  const { farmId } = useParams()
  const id = Number(farmId)

  const [farm, setFarm] = useState(null)
  const [twin, setTwin] = useState(null)
  const [readings, setReadings] = useState([])
  const [alerts, setAlerts] = useState([])
  const [error, setError] = useState('')

  const loadAll = useCallback(async () => {
    try {
      const [farms, history, alertList] = await Promise.all([
        api.listFarms(),
        api.sensorHistory(id, 50),
        api.listAlerts(id),
      ])
      setFarm(farms.find((f) => f.id === id) || null)
      setReadings(history)
      setAlerts(alertList)

      try {
        setTwin(await api.digitalTwin(id))
      } catch {
        setTwin(await api.refreshDigitalTwin(id))
      }
    } catch (err) {
      setError(err.message)
    }
  }, [id])

  useEffect(() => {
    loadAll()
    const interval = setInterval(loadAll, REFRESH_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [loadAll])

  if (error) return <p className="text-danger">{error}</p>
  if (!farm) return <p className="text-gray-400">Loading farm...</p>

  const healthTone = twin?.crop_health_score >= 80 ? 'good' : twin?.crop_health_score >= 50 ? 'warn' : 'bad'
  const pestTone = twin?.pest_risk === 'low' ? 'good' : twin?.pest_risk === 'medium' ? 'warn' : 'bad'

  return (
    <div>
      <Link to="/app" className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-primary mb-4">
        <ArrowLeft size={14} /> Back to farms
      </Link>
      <h1 className="text-2xl font-bold mb-1 text-gradient">{farm.name}</h1>
      <p className="text-sm text-gray-400 mb-5">
        {farm.area_hectares} ha &middot; {farm.soil_type} soil
      </p>

      {twin && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6"
        >
          <StatCard icon={HeartPulse} label="Crop Health" value={`${twin.crop_health_score}/100`} tone={healthTone} />
          <StatCard icon={Droplets} label="Soil Moisture" value={`${twin.soil_moisture_pct}%`} sub={twin.irrigation_status.replaceAll('_', ' ')} />
          <StatCard icon={Bug} label="Pest Risk" value={twin.pest_risk} tone={pestTone} />
          <StatCard icon={Sprout} label="Growth Stage" value={twin.crop_growth_stage.replaceAll('_', ' ')} />
          <StatCard icon={CloudSun} label="Weather" value={twin.weather_condition} />
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-2 glass-card rounded-xl p-4">
          <h2 className="font-semibold mb-2 text-gray-100">Sensor History</h2>
          <SensorHistoryChart readings={readings} />
        </div>
        <FarmMap farm={farm} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <AlertsPanel farmId={id} alerts={alerts} onChange={loadAll} />
        <DiseaseDetectionCard farmId={id} />
        <RecommendationTools farmId={id} />
      </div>

      <div className="grid grid-cols-1">
        <ChatWidget farmId={id} />
      </div>
    </div>
  )
}
