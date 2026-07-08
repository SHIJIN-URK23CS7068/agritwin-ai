import { AlertTriangle, Bell, CheckCircle } from 'lucide-react'
import { api } from '../api/client'

const SEVERITY_STYLES = {
  critical: 'border-l-danger text-danger',
  warning: 'border-l-accent text-accent',
  info: 'border-l-secondary text-secondary',
}

export default function AlertsPanel({ farmId, alerts, onChange }) {
  async function markRead(alertId) {
    await api.markAlertRead(farmId, alertId)
    onChange()
  }

  return (
    <div className="glass-card rounded-xl p-4">
      <h2 className="font-semibold flex items-center gap-2 mb-3 text-gray-100">
        <Bell size={16} /> Alerts
      </h2>
      {alerts.length === 0 ? (
        <p className="text-sm text-gray-400 flex items-center gap-1">
          <CheckCircle size={14} className="text-primary" /> No alerts -- all clear.
        </p>
      ) : (
        <ul className="space-y-2 max-h-72 overflow-y-auto">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className={`border-l-4 pl-3 py-1.5 text-sm rounded-r-md bg-white/5 ${SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.info}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-gray-300 flex-1">
                  <AlertTriangle size={12} className="inline mr-1 -mt-0.5" />
                  {alert.message}
                </p>
                {!alert.is_read && (
                  <button
                    onClick={() => markRead(alert.id)}
                    className="text-xs text-gray-400 hover:text-primary whitespace-nowrap"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
