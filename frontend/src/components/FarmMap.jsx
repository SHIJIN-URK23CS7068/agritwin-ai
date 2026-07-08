import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

const defaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

export default function FarmMap({ farm }) {
  return (
    <div className="glass-card rounded-xl p-2 overflow-hidden">
      <MapContainer
        center={[farm.latitude, farm.longitude]}
        zoom={13}
        style={{ height: '250px', width: '100%', borderRadius: '0.5rem' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors &copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <Marker position={[farm.latitude, farm.longitude]} icon={defaultIcon}>
          <Popup>{farm.name}</Popup>
        </Marker>
      </MapContainer>
    </div>
  )
}
