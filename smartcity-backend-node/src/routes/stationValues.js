import express from "express";
import fetch from "node-fetch";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const NEXTBIKE_STATIONS_URL = process.env.NEXTBIKE_GBFS_URL;
    const NEXTBIKE_STATUS_URL = process.env.NEXTBIKE_STATUS_URL;

    const [infoRes, statusRes] = await Promise.all([
      fetch(NEXTBIKE_STATIONS_URL),
      fetch(NEXTBIKE_STATUS_URL),
    ]);

    const [infoData, statusData] = await Promise.all([
      infoRes.json(),
      statusRes.json(),
    ]);

    if (!infoData.data?.stations)
      return res.status(404).json({ message: "No station info found" });
    if (!statusData.data?.stations)
      return res.status(404).json({ message: "No station status found" });

    const stationMap = new Map();
    infoData.data.stations.forEach((s) => {
      stationMap.set(s.station_id, {
        station_id: s.station_id,
        name: s.name,
        short_name: s.short_name,
        lat: s.lat,
        lon: s.lon,
        capacity: s.capacity ?? null,
        num_bikes_available: 0,
        num_docks_available: 0,
        is_installed: false,
      });
    });

    statusData.data.stations.forEach((statusInfo) => {
      const station = stationMap.get(statusInfo.station_id);
      if (station) {
        station.num_bikes_available = statusInfo.num_bikes_available ?? 0;
        station.num_docks_available = statusInfo.num_docks_available ?? 0;
        station.is_installed = statusInfo.is_installed ?? false;
        stationMap.set(statusInfo.station_id, station);
      }
    });

    const stationValues = Array.from(stationMap.values());

    res.json({ data: { stationValues } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stations" });
  }
});

export default router;
