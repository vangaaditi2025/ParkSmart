
const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

const CHANNEL_ID = process.env.THINGSPEAK_CHANNEL_ID;
const READ_API_KEY = process.env.THINGSPEAK_READ_API_KEY;

const THINGSPEAK_URL =
  `https://api.thingspeak.com/channels/${CHANNEL_ID}/feeds.json`;

// HOME ROUTE
app.get("/", (req, res) => {
  res.send("Smart Parking Backend is Running!");
});

// LATEST PARKING DATA
app.get("/api/parking/latest", async (req, res) => {
  try {
    const response = await axios.get(THINGSPEAK_URL, {
      params: {
        api_key: READ_API_KEY,
        results: 1
      }
    });

    const feed = response.data.feeds[0];

    if (!feed) {
      return res.status(404).json({
        message: "No parking data available"
      });
    }

    const occupied = Number(feed.field5) || 0;
    const available = Number(feed.field6) || 0;

    res.json({
      slots: [
        Number(feed.field1) || 0,
        Number(feed.field2) || 0,
        Number(feed.field3) || 0,
        Number(feed.field4) || 0
      ],
      occupied,
      available,
      occupancyPercentage: Number(feed.field7) || 0,
      parkingFull: Number(feed.field8) === 1,
      lastUpdated: feed.created_at
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch ThingSpeak data",
      error: error.message
    });
  }
});

// PARKING HISTORY
app.get("/api/parking/history", async (req, res) => {
  try {
    const response = await axios.get(THINGSPEAK_URL, {
      params: {
        api_key: READ_API_KEY,
        results: 20
      }
    });

    const history = response.data.feeds.map(feed => ({
      time: feed.created_at,
      occupied: Number(feed.field5) || 0,
      available: Number(feed.field6) || 0,
      percentage: Number(feed.field7) || 0
    }));

    res.json(history);

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch parking history",
      error: error.message
    });
  }
});

// LATEST ULTRASONIC SENSOR READINGS
app.get("/api/sensors/latest", async (req, res) => {
  try {
    const sensorUrl =
      `https://api.thingspeak.com/channels/${process.env.SENSOR_CHANNEL_ID}/feeds.json`;

    const response = await axios.get(sensorUrl, {
      params: {
        api_key: process.env.SENSOR_READ_API_KEY,
        results: 1
      }
    });

    const feed = response.data.feeds[0];

    if (!feed) {
      return res.status(404).json({
        message: "No sensor readings available"
      });
    }

    res.json({
      sensors: [
        Number(feed.field1),
        Number(feed.field2),
        Number(feed.field3),
        Number(feed.field4)
      ],
      lastUpdated: feed.created_at
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch sensor readings",
      error: error.message
    });
  }
});

// PARKING USAGE REPORT
app.get("/api/parking/report", async (req, res) => {
  try {
    const response = await axios.get(THINGSPEAK_URL, {
      params: {
        api_key: READ_API_KEY,
        results: 8000
      }
    });

    const feeds = response.data.feeds || [];

    if (feeds.length === 0) {
      return res.status(404).json({
        message: "No parking records available"
      });
    }

    // Ensure records are processed from oldest to newest.
    const records = [...feeds].sort(
      (a, b) =>
        new Date(a.created_at) - new Date(b.created_at)
    );

    let totalSessions = 0;
    let totalOccupancy = 0;
    let peakOccupancy = 0;

    const slotUsage = [0, 0, 0, 0];

    let previousSlots = null;

    records.forEach(feed => {
      const currentSlots = [
        Number(feed.field1),
        Number(feed.field2),
        Number(feed.field3),
        Number(feed.field4)
      ];

      const percentage = Number(feed.field7) || 0;

      totalOccupancy += percentage;
      peakOccupancy = Math.max(peakOccupancy, percentage);

      if (previousSlots !== null) {
        currentSlots.forEach((status, index) => {
          const wasAvailable = previousSlots[index] === 0;
          const isOccupied = status === 1;

          // Count a new vehicle entry.
          if (wasAvailable && isOccupied) {
            totalSessions++;
            slotUsage[index]++;
          }
        });
      }

      previousSlots = currentSlots;
    });

    const averageOccupancy = Math.round(
      totalOccupancy / records.length
    );

    const highestSlotUsage = Math.max(...slotUsage);

    const mostUsedSlot =
      highestSlotUsage === 0
        ? null
        : slotUsage.indexOf(highestSlotUsage) + 1;

    res.json({
      totalParkingSessions: totalSessions,
      averageOccupancy,
      mostUsedSlot,
      mostUsedSlotSessions: highestSlotUsage,
      peakOccupancy,
      slotUsage: slotUsage.map((sessions, index) => ({
        slot: index + 1,
        sessions
      })),
      recordsAnalyzed: records.length,
      firstRecord: records[0].created_at,
      lastRecord: records[records.length - 1].created_at
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to generate parking usage report",
      error: error.message
    });
  }
});

// START SERVER
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
