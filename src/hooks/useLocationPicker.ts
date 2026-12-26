import * as Location from "expo-location";
import { useCallback, useState } from "react";

export interface Coordinate {
  latitude: number;
  longitude: number;
}

export function useLocationPicker(initialCoord?: Coordinate) {
  const [coordinate, setCoordinate] = useState<Coordinate | null>(
    initialCoord ?? null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchCurrentLocation = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg(
          "Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan perangkat.",
        );
        return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const nextCoord: Coordinate = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setCoordinate(nextCoord);
      return nextCoord;
    } catch {
      setErrorMsg("Gagal mengambil lokasi saat ini. Pastikan GPS aktif.");
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    coordinate,
    setCoordinate,
    isLoading,
    errorMsg,
    fetchCurrentLocation,
  };
}
