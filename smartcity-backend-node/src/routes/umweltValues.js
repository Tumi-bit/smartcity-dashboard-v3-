// import express from "express";
// import fetch from "node-fetch";
// import dotenv from "dotenv";

// dotenv.config();

// const router = express.Router();
// const API_KEY = process.env.OPENAQ_API_KEY;
// const headers = API_KEY ? { "x-api-key": API_KEY } : {};

// function isoTodayRange() {
//   const now = new Date();
//   const start = new Date(now);
//   start.setUTCHours(0, 0, 0, 0);
//   const end = new Date(now);
//   end.setUTCHours(23, 59, 59, 999);

//   return { from: start.toISOString(), to: end.toISOString() };
// }

// router.get("/", async (req, res) => {
//   try {
//     const { from, to } = isoTodayRange();
//     console.log(from);
//     console.log(to);

//     const locUrl = `https://api.openaq.org/v3/locations?coordinates=52.52,13.405&radius=10000&limit=100`;
//     const locResp = await fetch(locUrl, { headers });
//     if (!locResp.ok) throw new Error(`Locations API: ${locResp.status}`);
//     const locData = await locResp.json();

//     const parameterNames = ["pm25", "no2", "co2"];
//     const sensors = [];
//     for (const loc of locData.results) {
//       console.log(loc.coordinates);
//       for (const sensor of loc.sensors) {
//         if (parameterNames.includes(sensor.parameter.name)) {
//           sensors.push({ id: sensor.id, parameter: sensor.parameter.name });
//         }
//       }
//     }
//     console.log(sensors);
//     console.log(sensors.length);

//     if (sensors.length === 0) {
//       return res
//         .status(404)
//         .json({ error: "No relevant sensors found in Berlin" });
//     }

//     const measurementsByParam = {};
//     for (const { id, parameter } of sensors) {
//       const measUrl = `https://api.openaq.org/v3/sensors/${id}/measurements?datetime_from=${from}&datetime_to=${to}&limit=10`;

//       const measResp = await fetch(measUrl, { headers });
//       if (!measResp.ok) {
//         console.warn(
//           `Sensor ${id} (${parameter}) fetch failed: ${measResp.status}`
//         );
//         continue;
//       }
//       const measData = await measResp.json();
//       measurementsByParam[parameter] = measurementsByParam[parameter] || [];
//       measurementsByParam[parameter].push(...(measData.results || []));
//     }

//     res.json({
//       date: from,
//       measurements: measurementsByParam,
//     });
//   } catch (err) {
//     console.error("Error in /umweltValues:", err);
//     res.status(500).json({ error: "Failed to fetch measurements" });
//   }
// });

// export default router;

import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

const API_KEY = process.env.OPENAQ_API_KEY;
const headers = API_KEY ? { "x-api-key": API_KEY } : {};

const PARAMETERS = ["pm25", "no2", "co2"];
const BERLIN_COORDS = "52.52,13.405";
const RADIUS_METERS = 10000;

function isoTodayRange() {
  const now = new Date();

  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);

  const end = new Date(now);
  end.setUTCHours(23, 59, 59, 999);

  return {
    from: start.toISOString(),
    to: end.toISOString(),
  };
}

router.get("/", async (req, res) => {
  try {
    const { from, to } = isoTodayRange();

    const locationsUrl = `https://api.openaq.org/v3/locations?coordinates=${BERLIN_COORDS}&radius=${RADIUS_METERS}&limit=100`;
    const locationsResp = await fetch(locationsUrl, { headers });

    if (!locationsResp.ok) {
      throw new Error(`Locations API failed: ${locationsResp.status}`);
    }

    const locationsData = await locationsResp.json();

    const sensors = [];

    for (const loc of locationsData.results || []) {
      if (!loc.coordinates) continue;

      const { latitude, longitude } = loc.coordinates;

      for (const sensor of loc.sensors || []) {
        const paramName = sensor.parameter?.name;
        if (PARAMETERS.includes(paramName)) {
          sensors.push({
            sensorId: sensor.id,
            parameter: paramName,
            coordinates: [longitude, latitude],
            locationName: loc.name || "Unknown location",
          });
        }
      }
    }
    console.log(sensors);
    console.log(sensors.length);

    if (sensors.length === 0) {
      return res.status(404).json({
        error: "No relevant air quality sensors found",
      });
    }

    const measurementsByParam = {};

    for (const sensor of sensors) {
      const { sensorId, parameter, coordinates, locationName } = sensor;

      const measurementsUrl =
        `https://api.openaq.org/v3/sensors/${sensorId}/measurements` +
        `?datetime_from=${from}&datetime_to=${to}&limit=1&sort=desc`;

      const measResp = await fetch(measurementsUrl, { headers });

      if (!measResp.ok) {
        console.warn(
          `Measurement fetch failed for sensor ${sensorId}: ${measResp.status}`
        );
        continue;
      }

      const measData = await measResp.json();
      const latest = measData.results?.[0];

      if (!latest || latest.value == null) continue;

      if (!measurementsByParam[parameter]) {
        measurementsByParam[parameter] = [];
      }

      measurementsByParam[parameter].push({
        value: latest.value,
        unit: latest.parameter?.units || "",
        datetime:
          latest.datetime?.utc ??
          latest.datetime?.local ??
          new Date().toISOString(),
        coordinates,
        locationName,
        sensorId,
      });
    }

    res.json({
      date: from,
      measurements: measurementsByParam,
    });
  } catch (err) {
    console.error("Error in /umweltValues:", err);
    res.status(500).json({
      error: "Failed to fetch air quality measurements",
    });
  }
});

export default router;
