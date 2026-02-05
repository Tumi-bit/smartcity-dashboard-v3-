import express from "express";
import fetch from "node-fetch";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const DOTT_URL = process.env.DOTT_SCOOTER_STATUS_URL;
    console.log(
      "DOTT_SCOOTER_STATUS_URL:",
      process.env.DOTT_SCOOTER_STATUS_URL
    );

    const response = await fetch(DOTT_URL);
    const data = await response.json();

    if (!data.data?.bikes) {
      return res.status(404).json({ message: "No dott vehicle found " });
    }

    const allVehicles = data.data?.bikes?.filter(
      (v) => !v.is_disabled && !v.is_reserved
    );

    const scooters = allVehicles
      .filter((v) => v.vehicle_type_id === "dott_scooter")
      .map((v) => ({
        id: v.bike_id,
        lat: v.lat,
        lon: v.lon,
        range_m: v.current_range_meters,
        battery_percent: Math.round(v.current_fuel_percent * 100),
        last_reported: v.last_reported,
        rental_uris: v.rental_uris,
        type: "scooter",
      }));

    const bikes = allVehicles
      .filter((v) => v.vehicle_type_id === "dott_bicycle")
      .map((v) => ({
        id: v.bike_id,
        lat: v.lat,
        lon: v.lon,
        range_m: v.current_range_meters,
        battery_percent: Math.round(v.current_fuel_percent * 100),
        last_reported: v.last_reported,
        rental_uris: v.rental_uris,
        type: "bike",
      }));

    res.json({ data: { scooters, bikes } });
  } catch (err) {
    console.error("Error fetching Dott vehicles", err);
    res.status(500).json({ error: "Failed to fetch Dott Vehicles" });
  }
});

export default router;
