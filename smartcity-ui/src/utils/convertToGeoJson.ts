import { FeatureCollection, Point } from "geojson";

interface Station {
  station_id: string;
  name: string;
  short_name: string;
  lat: number;
  lon: number;
  capacity: number;
  rental_uris?: {
    android?: string;
    ios?: string;
    web?: string;
  };
  is_virtual_station: boolean;
  num_bikes_available?: number;
  num_docks_available?: number;
  is_installed?: boolean;
}
interface StationProperties {
  station_id: string;
  name: string;
  short_name: string;
  capacity: number;
  rental_uris?: {
    android?: string;
    ios?: string;
    web?: string;
  };
  is_virtual_station: boolean;
  num_bikes_available?: number;
  num_docks_available?: number;
  is_installed?: boolean;
}

export const convertToGeoJson = (
  stations: Station[]
): FeatureCollection<Point, StationProperties> => {
  return {
    type: "FeatureCollection",
    features: stations.map((station) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [station.lon, station.lat],
      },
      properties: {
        station_id: station.station_id,
        name: station.name,
        short_name: station.short_name,
        capacity: station.capacity,
        rental_uris: station.rental_uris,
        is_virtual_station: station.is_virtual_station,
        num_bikes_available: station.num_bikes_available ?? 0,
        num_docks_available: station.num_docks_available ?? 0,
        is_installed: station.is_installed ?? false,
      },
    })),
  };
};

export interface UmweltMeasurement {
  value: number;
  unit: string;
  datetime: string;
  coordinates: [number, number]; // [lng, lat]
  locationName: string;
}

interface UmweltProperties {
  parameter: string;
  value: number;
  unit: string;
  datetime: string;
  location: string;
}

export const umweltToGeoJson = (
  measurements: UmweltMeasurement[],
  parameter: string
): FeatureCollection<Point, UmweltProperties> => ({
  type: "FeatureCollection",
  features: measurements.map((m) => ({
    type: "Feature",
    geometry: {
      type: "Point",
      coordinates: m.coordinates,
    },
    properties: {
      parameter,
      value: m.value,
      unit: m.unit,
      datetime: m.datetime,
      location: m.locationName,
    },
  })),
});
