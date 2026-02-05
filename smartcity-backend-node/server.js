import dotenv from "dotenv";
dotenv.config();
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import stationValues from "./src/routes/stationValues.js";
import dottVehicleValues from "./src/routes/dottVehicleValues.js";
import umweltValues from "./src/routes/umweltValues.js";
import path from "path";
import fs from "fs";

const app = express();
const PORT = process.env.PORT || 4040;
// console.log("Station URL:", NEXTBIKE_STATIONS_URL);
const MONGO_URI = process.env.MONGO_URI;

app.use(express.json());
app.use(cors({ origin: "http://localhost:3000" }));

const __dirname = path.resolve();
const districtsPath = path.join(__dirname, "data", "berlin_districts.geojson");

const districtsData = JSON.parse(fs.readFileSync(districtsPath, "utf-8"));

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/districts", (req, res) => {
  res.json(districtsData);
});

app.use("/stationValues", stationValues);

app.use("/dottVehicleValues", dottVehicleValues);

app.use("/umweltValues", umweltValues);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Server running on port", process.env.PORT);
  console.log("Station URL:", process.env.NEXTBIKE_STATIONS_URL);
});
