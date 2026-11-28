"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

export const CITIES = [
  { n: "Seoul", lat: 37.5665, lng: 126.978 },
  { n: "Tokyo", lat: 35.6762, lng: 139.6503 },
  { n: "Mexico City", lat: 19.4326, lng: -99.1332 },
  { n: "Paris", lat: 48.8566, lng: 2.3522 },
  { n: "Madrid", lat: 40.4168, lng: -3.7038 },
  { n: "London", lat: 51.5074, lng: -0.1278 },
  { n: "New York", lat: 40.7128, lng: -74.006 },
  { n: "San Francisco", lat: 37.7749, lng: -122.4194 },
  { n: "Rome", lat: 41.9028, lng: 12.4964 },
  { n: "Bangkok", lat: 13.7563, lng: 100.5018 },
  { n: "Lisbon", lat: 38.7223, lng: -9.1393 },
  { n: "Marrakech", lat: 31.6295, lng: -7.9811 },
  { n: "Buenos Aires", lat: -34.6037, lng: -58.3816 },
  { n: "Sydney", lat: -33.8688, lng: 151.2093 },
];

const goldIcon = L.divIcon({
  className: "",
  html: '<div style="width:14px;height:14px;border-radius:50%;background:linear-gradient(180deg,#E3C878,#C9A24B);border:2px solid #1A1114;box-shadow:0 2px 6px rgba(0,0,0,.4);"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const roseIcon = L.divIcon({
  className: "",
  html: '<div style="width:18px;height:18px;border-radius:50%;background:#B23A5E;border:2.5px solid #FAF0EE;box-shadow:0 2px 8px rgba(0,0,0,.5);"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

type Picked = { name: string; lat: number; lng: number };

function ClickHandler({ onPick }: { onPick: (p: Picked) => void }) {
  useMapEvents({
    click(e) {
      const name = window.prompt("Name this city or place:");
      if (name && name.trim()) {
        onPick({ name: name.trim(), lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
}

export default function CityMap({
  picked,
  onPick,
}: {
  picked: Picked | null;
  onPick: (p: Picked) => void;
}) {
  return (
    <MapContainer
      id="map"
      center={[30, 10]}
      zoom={1.6}
      worldCopyJump
      style={{ height: 340 }}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      {CITIES.map((c) => (
        <Marker
          key={c.n}
          position={[c.lat, c.lng]}
          icon={goldIcon}
          eventHandlers={{ click: () => onPick({ name: c.n, lat: c.lat, lng: c.lng }) }}
        />
      ))}
      {picked ? <Marker position={[picked.lat, picked.lng]} icon={roseIcon} /> : null}
      <ClickHandler onPick={onPick} />
    </MapContainer>
  );
}
