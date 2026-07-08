import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function SensorHistoryChart({ readings }) {
  const data = [...readings]
    .reverse()
    .map((r) => ({
      time: new Date(r.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      'Soil Moisture %': r.soil_moisture_pct,
      'Air Temp C': r.air_temperature_c,
      'Humidity %': r.humidity_pct,
    }))

  if (data.length === 0) {
    return <p className="text-gray-400 text-sm">No sensor history yet.</p>
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff" className="opacity-10" />
        <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#9ca3af' }} />
        <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
        <Tooltip contentStyle={{ background: '#0b1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" dataKey="Soil Moisture %" stroke="#10b981" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="Air Temp C" stroke="#f97316" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="Humidity %" stroke="#38bdf8" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
