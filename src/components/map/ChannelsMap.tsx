"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Channel } from "@/types/supabase";

type ChannelsMapProps = {
  channels: (Channel & { latitude: number; longitude: number })[];
};

const KINSHASA_CENTER: [number, number] = [-4.3217, 15.3125];

function MapController({ channels }: { channels: ChannelsMapProps["channels"] }) {
  const map = useMap();
  if (channels.length > 0) {
    const bounds = L.latLngBounds(
      channels.map((c) => [c.latitude!, c.longitude!] as [number, number])
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
  }
  return null;
}

function createIcon(color: string) {
  return L.divIcon({
    html: `<div style="width:24px;height:24px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 2px 5px rgba(0,0,0,0.3)"></div>`,
    className: "custom-marker",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

const tvIcon = createIcon("#e63946");
const radioIcon = createIcon("#28a745");

export default function ChannelsMap({ channels }: ChannelsMapProps) {
  return (
    <div className="h-[500px] w-full overflow-hidden rounded-lg">
      <MapContainer
        center={KINSHASA_CENTER}
        zoom={10}
        className="h-full w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController channels={channels} />
        {channels.map((ch) => (
          <Marker
            key={ch.id}
            position={[ch.latitude!, ch.longitude!]}
            icon={ch.type === "TV" ? tvIcon : radioIcon}
          >
            <Popup>
              <div className="min-w-[200px] p-2">
                <h3 className="font-semibold text-gray-900">{ch.name}</h3>
                <span
                  className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
                    ch.type === "TV" ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {ch.type}
                </span>
                {ch.address && (
                  <p className="mt-2 text-sm text-gray-600">{ch.address}</p>
                )}
                {ch.location && (
                  <p className="text-sm text-gray-500">{ch.location}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
