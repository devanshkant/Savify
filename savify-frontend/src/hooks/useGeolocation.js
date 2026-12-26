import { useEffect, useState } from "react";

const readStoredCoords = () => {
  const rawLat = localStorage.getItem("userLat");
  const rawLng = localStorage.getItem("userLng");

  // not null and not empty strings
  if (!rawLat || !rawLng) return null;

  const lat = Number(rawLat);
  const lng = Number(rawLng);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
};

export default function useGeolocation({ fallback } = {}) {
  const [coords, setCoords] = useState(() => readStoredCoords() || fallback || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const resolveFallback = (message) => {
      const resolved = readStoredCoords() || fallback;
      if (resolved) {
        setCoords(resolved);
      } else {
        setError(message);
      }
      setLoading(false);
    };

    if (!navigator.geolocation) {
      resolveFallback("Geolocation is not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords: position }) => {
        const resolved = { lat: position.latitude, lng: position.longitude };
        setCoords(resolved);
        localStorage.setItem("userLat", resolved.lat);
        localStorage.setItem("userLng", resolved.lng);
        setLoading(false);
      },
      () => resolveFallback("Unable to access your location."),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [fallback?.lat, fallback?.lng]);

  return { coords, loading, error };
}