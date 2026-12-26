import { useEffect, useState } from "react";

const readStoredCoords = () => {
  const lat = Number(localStorage.getItem("userLat"));
  const lng = Number(localStorage.getItem("userLng"));
  return Number.isFinite(lat) && Number.isFinite(lng) && localStorage.getItem("userLat") !== null && localStorage.getItem("userLng") !== null
    ? { lat, lng }
    : null;
};

export default function useGeolocation({ fallback } = {}) {
  const [coords, setCoords] = useState(() => readStoredCoords() || fallback || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const resolveFallback = (message) => {
      const stored = readStoredCoords();
      const resolved = fallback || stored;
      if (resolved) {
        setCoords(resolved);
        localStorage.setItem("userLat", resolved.lat);
        localStorage.setItem("userLng", resolved.lng);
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
    );
  }, [fallback?.lat, fallback?.lng]);

  return { coords, loading, error };
}
