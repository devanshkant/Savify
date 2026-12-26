import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for missing marker pin icon in React/Vite
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Moves the map view when the coordinates change
function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], map.getZoom());
    }
  }, [lat, lng, map]);
  return null;
}

// Listens for clicks on the map
function ClickHandler({ onChange }) {
  useMapEvents({
    click(e) {
      onChange({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function LocationPicker({ lat, lng, onChange }) {
  const position = [lat , lng];

  return (
    <div style={{ marginTop: "8px", marginBottom: "16px" }}>
      <p style={{ fontSize: "0.85rem", marginBottom: "6px", color: "#666" }}>
        Click on the map to set your exact location:
      </p>
      <div style={{ height: "220px", width: "100%", borderRadius: "8px", overflow: "hidden", border: "1px solid #ccc" }}>
        <MapContainer center={position} zoom={14} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={position} />
          <ClickHandler onChange={onChange} />
          <RecenterMap lat={position[0]} lng={position[1]} />
        </MapContainer>
      </div>
      <p style={{ fontSize: "0.75rem", marginTop: "4px", color: "#888" }}>
        Selected: {position[0].toFixed(5)}, {position[1].toFixed(5)}
      </p>
    </div>
  );
}