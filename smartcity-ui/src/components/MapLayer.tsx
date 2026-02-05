import { useRef, useEffect, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { config } from "../config";
import {
  convertToGeoJson,
  umweltToGeoJson,
} from "../utils/convertToGeoJson.ts";
import "./mapLayer.scss";
import Weather from "./Weather.tsx";

interface MapLayerProps {
  activeLayers: string[];
}

const MapLayer: React.FC<MapLayerProps> = ({ activeLayers }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const popupRef = useRef<mapboxgl.Popup | null>(null);

  mapboxgl.accessToken = config.map.token;

  //Initialize map
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      mapInstanceRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/streets-v11",
        center: [config.map.longitude, config.map.latitude],
        zoom: config.map.zoom,
      });

      mapInstanceRef.current.addControl(
        new mapboxgl.NavigationControl(),
        "top-right"
      );

      mapInstanceRef.current.addControl(
        new mapboxgl.ScaleControl({
          maxWidth: 100,
          unit: "metric",
        }),
        "bottom-left"
      );

      mapInstanceRef.current.addControl(
        new mapboxgl.AttributionControl({
          compact: true,
        }),
        "bottom-right"
      );
      mapInstanceRef.current.on("load", () => {
        setMapLoaded(true);
      });
    }
  }, []);

  // Fetch merged stations info + status
  useEffect(() => {
    if (!mapLoaded) return;

    const fetchStations = async () => {
      try {
        const res = await fetch("http://localhost:4040/stationValues");
        const data = await res.json();
        if (!data.data?.stationValues) {
          console.error("no stations in response:", data);
          return;
        }

        const stations = data.data.stationValues;
        console.log(`Fetched ${stations.length} merged stations`);

        const geojson = convertToGeoJson(stations);

        if (!mapInstanceRef.current?.getSource("stations")) {
          mapInstanceRef.current?.addSource("stations", {
            type: "geojson",
            data: geojson,
          });

          // Add layer
          mapInstanceRef.current?.addLayer({
            id: "stations-layer",
            type: "circle",
            source: "stations",
            paint: {
              "circle-radius": 5,
              "circle-color": [
                "case",
                ["==", ["coalesce", ["get", "num_bikes_available"], 0], 0],
                "#d9534f",
                ["<", ["coalesce", ["get", "num_bikes_available"], 0], 3],
                "#f0ad4e",
                "#5cb85c",
              ],
              "circle-stroke-width": 1,
              "circle-opacity": 0.8,
              "circle-stroke-color": "#fff",
            },
          });

          mapInstanceRef.current?.on("click", "stations-layer", (e) => {
            if (!e.features || !e.features[0].properties) return;
            const props = e.features[0].properties;
            new mapboxgl.Popup()
              .setLngLat(e.lngLat)
              .setHTML(
                `<strong>${props.name}</strong><br/>
                Capacity: ${props.capacity}<br />
                Bikes available: ${props.num_bikes_available ?? "?"}<br />
                Docks available: ${props.num_docks_available ?? "?"}`
              )
              .addTo(mapInstanceRef.current!);
          });

          mapInstanceRef.current?.on("mouseenter", "stations-layer", () => {
            mapInstanceRef.current!.getCanvas().style.cursor = "pointer";
          });
          mapInstanceRef.current?.on("mouseleave", "stations-layer", () => {
            mapInstanceRef.current!.getCanvas().style.cursor = "";
          });
        } else {
          (
            mapInstanceRef.current.getSource(
              "stations"
            ) as mapboxgl.GeoJSONSource
          ).setData(geojson);
        }

        const visibility = activeLayers.includes("bike_stations")
          ? "visible"
          : "none";
        mapInstanceRef.current?.setLayoutProperty(
          "stations-layer",
          "visibility",
          visibility
        );
      } catch (err) {
        console.error("Error fetching stations:", err);
      }
    };

    fetchStations();
  }, [mapLoaded, activeLayers]);

  useEffect(() => {
    if (!mapLoaded) return;

    const map = mapInstanceRef.current!;
    const districtSource = "berlin_districts";

    const fetchDistricts = async () => {
      try {
        const res = await fetch("http://localhost:4040/api/districts");
        const geojson = await res.json();

        if (!map.getSource(districtSource)) {
          map.addSource(districtSource, {
            type: "geojson",
            data: geojson,
          });

          map.addLayer({
            id: "berlin-districts-outline",
            type: "line",
            source: districtSource,
            paint: {
              "line-color": "#003366",
              "line-width": 2,
            },
          });

          map.addLayer({
            id: "berlin-districts-fill",
            type: "fill",
            source: districtSource,
            paint: {
              "fill-color": "#1E90FF",
              "fill-opacity": 0.15,
            },
          });

          popupRef.current = new mapboxgl.Popup({
            closeButton: false,
            closeOnClick: false,
          });
          map.on("mousemove", "berlin-districts-fill", (e) => {
            const feature = e.features?.[0];
            if (!feature) return;

            map.getCanvas().style.cursor = "pointer";
            const coordinates = e.lngLat;
            const districtName =
              feature.properties?.SB_Name ||
              feature.properties?.SB_BEZ ||
              "Unknown district";

            popupRef
              .current!.setLngLat(coordinates)
              .setHTML(`<strong>${districtName}</strong>`)
              .addTo(map);
          });

          map.on("mouseleave", "berlin-districts-fill", () => {
            map.getCanvas().style.cursor = "";
            popupRef.current?.remove();
          });
        }

        //   map.on("mousemove", "berlin-districts-fill", (e) => {
        //     const feature = e.features?.[0];
        //     if (!feature) return;

        //     map.getCanvas().style.cursor = "pointer";
        //     const coordinates = e.lngLat as any;
        //     const districtName =
        //       feature.properties?.SB_Name ||
        //       feature.properties?.SB_BEZ ||
        //       "Unknown district";

        //     popupRef
        //       .current!.setLngLat(coordinates)
        //       .setHTML(`<strong>${districtName}</strong>`)
        //       .addTo(map);
        //   });

        //   map.on("mouseleave", "berlin-districts-fill", () => {
        //     map.getCanvas().style.cursor = "";
        //     popupRef.current?.remove();
        //   });
        // }

        // Add WMS raster
        if (!map.getSource("berlin-wms")) {
          map.addSource("berlin-wms", {
            type: "raster",
            tiles: [
              "https://gdi.berlin.de/services/wms/alkis_ortsteile?service=WMS&version=1.3.0&request=GetMap&format=image/png&transparent=true&layers=ortsteile&styles=alkis_ortsteile&width=256&height=256&CRS=EPSG:3857&bbox={bbox-epsg-3857}",
            ],
            tileSize: 256,
          });

          map.addLayer({
            id: "berlin-wms-layer",
            type: "raster",
            source: "berlin-wms",
            layout: { visibility: "none" },
            paint: { "raster-opacity": 0.8 },
          });
        }

        // Layer visibility control
        // Set fill + WMS visibility based on activeLayer
        const visible = activeLayers.includes("berlin_districts")
          ? "visible"
          : "none";
        if (map.getLayer("berlin-districts-fill"))
          map.setLayoutProperty("berlin-districts-fill", "visibility", visible);
        if (map.getLayer("berlin-wms-layer"))
          map.setLayoutProperty("berlin-wms-layer", "visibility", visible);

        // Outline always visible
        if (map.getLayer("berlin-districts-outline"))
          map.setLayoutProperty(
            "berlin-districts-outline",
            "visibility",
            "visible"
          );
      } catch (err) {
        console.error("Error loading Berlin districts:", err);
      }
    };

    fetchDistricts();
  }, [mapLoaded, activeLayers]);

  //fetch dott vehicles

  useEffect(() => {
    if (!mapLoaded) return;

    const fetchDottVehicles = async () => {
      try {
        const res = await fetch("http://localhost:4040/dottVehicleValues");
        const data = await res.json();

        const scooters = data.data?.scooters || [];
        const bikes = data.data?.bikes || [];

        const map = mapInstanceRef.current!;

        const createOrUpdateLayer = (
          id: string,
          features: any[],
          color: string
        ) => {
          if (!map.getSource(id)) {
            map.addSource(id, {
              type: "geojson",
              data: { type: "FeatureCollection", features },
            });

            map.addLayer({
              id,
              type: "circle",
              source: id,
              paint: {
                "circle-radius": 6,
                "circle-color": color,
                "circle-stroke-width": 1,
                "circle-stroke-color": "#fff",
                "circle-opacity": 0.9,
              },
            });

            // Popup on click
            map.on("click", id, (e) => {
              if (!e.features || !e.features[0].properties) return;
              const props = e.features[0].properties;

              const fuel = parseFloat(props.current_fuel_percent);
              const range = parseFloat(props.current_range_meters);
              const disabled =
                props.is_disabled === "true" || props.is_disabled === true;
              const reserved =
                props.is_reserved === "true" || props.is_reserved === true;

              new mapboxgl.Popup()
                .setLngLat(e.lngLat)
                .setHTML(
                  `
                  <div style="font-family: sans-serif; font-size: 13px;">
                <strong>${props.vehicle_type_id ?? id}</strong><br/>
          
                Battery: ${
                  !isNaN(fuel) ? (fuel * 1).toFixed(0) + "%" : "?"
                }<br />
                Range: ${
                  !isNaN(range) ? (range / 1000).toFixed(1) + "km" : "?"
                }<br />
                Disabled: ${disabled ? "Yes" : "No"}</br>
                Reserved: ${reserved ? "Yes" : "No"}</br>
                </div>
              `
                )
                .addTo(map);
            });

            map.on("mouseenter", id, () => {
              map.getCanvas().style.cursor = "pointer";
            });
            map.on("mouseleave", id, () => {
              map.getCanvas().style.cursor = "";
            });
          } else {
            (map.getSource(id) as mapboxgl.GeoJSONSource).setData({
              type: "FeatureCollection",
              features,
            });
          }

          // Set visibility
          map.setLayoutProperty(
            id,
            "visibility",
            activeLayers.includes(id) ? "visible" : "none"
          );
        };

        const scooterFeatures = scooters.map((s: any) => ({
          type: "Feature",
          geometry: { type: "Point", coordinates: [s.lon, s.lat] },
          properties: {
            bike_id: s.bike_id,
            vehicle_type_id: s.type,
            current_fuel_percent: s.battery_percent ?? null,
            current_range_meters: s.range_m ?? null,
            is_disabled: s.is_disabled ?? false,
            is_reserved: s.is_reserved ?? false,
          },
        }));

        const bikeFeatures = bikes.map((b: any) => ({
          type: "Feature",
          geometry: { type: "Point", coordinates: [b.lon, b.lat] },
          properties: {
            bike_id: b.bike_id,
            vehicle_type_id: b.vehicle_type_id,
            current_fuel_percent: b.current_fuel_percent ?? null,
            current_range_meters: b.current_range_meters ?? null,
            is_disabled: b.is_disabled ?? false,
            is_reserved: b.is_reserved ?? false,
          },
        }));

        createOrUpdateLayer("dott_scooters", scooterFeatures, "#FF8800");
        createOrUpdateLayer("dott_bikes", bikeFeatures, "#0066FF");
      } catch (err) {
        console.error("Error fetching Dott vehicles:", err);
      }
    };

    fetchDottVehicles();
  }, [mapLoaded, activeLayers]);

  //AIR QUALITY
  useEffect(() => {
    if (!mapLoaded) return;

    const map = mapInstanceRef.current!;

    const fetchAirQuality = async () => {
      const res = await fetch("http://localhost:4040/umweltValues");
      const data = await res.json();

      const addLayer = (id: string, geojson: any) => {
        if (!map.getSource(id)) {
          map.addSource(id, { type: "geojson", data: geojson });

          map.addLayer({
            id,
            type: "circle",
            source: id,
            paint: {
              "circle-radius": [
                "interpolate",
                ["linear"],
                ["get", "value"],
                0,
                4,
                50,
                14,
              ],
              "circle-color": [
                "step",
                ["get", "value"],
                "#2ECC71",
                10,
                "#F1C40F",
                25,
                "#E67E22",
                50,
                "#E74C3C",
              ],
              "circle-opacity": 0.8,
              "circle-stroke-color": "#fff",
              "circle-stroke-width": 1,
            },
          });

          map.on("click", id, (e) => {
            const p = e.features?.[0].properties;
            new mapboxgl.Popup()
              .setLngLat(e.lngLat)
              .setHTML(
                `
              <strong>${p.location}</strong><br/>
              ${p.parameter.toUpperCase()}: ${p.value} ${p.unit}<br/>
              ${new Date(p.datetime).toLocaleString()}
            `
              )
              .addTo(map);
          });
        } else {
          (map.getSource(id) as mapboxgl.GeoJSONSource).setData(geojson);
        }

        map.setLayoutProperty(
          id,
          "visibility",
          activeLayers.includes(id) ? "visible" : "none"
        );
      };

      if (data.measurements.pm25) {
        addLayer("air_pm25", umweltToGeoJson(data.measurements.pm25, "pm25"));
      }

      if (data.measurements.no2) {
        addLayer("air_no2", umweltToGeoJson(data.measurements.no2, "no2"));
      }

      
    };

    fetchAirQuality();
  }, [mapLoaded, activeLayers]);

  // Search function
  const handleSearch = async () => {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
        searchQuery
      )}.json?access_token=${mapboxgl.accessToken}`
    );
    const data = await response.json();
    if (data.features && data.features.length > 0) {
      const [lng, lat] = data.features[0].center;
      mapInstanceRef.current?.flyTo({ center: [lng, lat], zoom: 15 });
    }
  };

  return (
    <div className="container ">
      <Weather lat={config.map.latitude} lon={config.map.longitude} />
      <div className="searchbar">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search for a location..."
          className="search-input"
        />
        <button onClick={handleSearch} className="search-button">
          Search
        </button>
      </div>
      <div ref={mapContainerRef} className="map_wrapper" />
    </div>
  );
};

export default MapLayer;
