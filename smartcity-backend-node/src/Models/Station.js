import mongoose from "mongoose";

export const Station = mongoose.model(
  "Station",
  new mongoose.Schema({
    station_id: String,
    name: String,
    lat: Number,
    lon: Number,
    capacity: Number,
  })
);
