"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";

const pin = L.divIcon({
  className: "",
  html: '<div style="width:20px;height:20px;border-radius:50%;background:#B23A5E;border:3px solid #FAF0EE;box-shadow:0 2px 8px rgba(0,0,0,.5);"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

/** A small, non-interactive map that confirms the chosen destination. */
export default function MiniMap({ lat, lng }: { lat: number; lng: number }) {
  return (
    <MapContainer
      key={`${lat},${lng}`}
      className="mini-map"
      center={[lat, lng]}
      zoom={9}
      zoomControl={false}
      dragging={false}
      scrollWheelZoom={false}
      doubleClickZoom={false}
      touchZoom={false}
      keyboard={false}
      boxZoom={false}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      <Marker position={[lat, lng]} icon={pin} />
    </MapContainer>
  );
}
