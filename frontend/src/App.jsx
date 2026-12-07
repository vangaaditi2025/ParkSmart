
import { useEffect, useState, useRef } from "react";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
} from "chart.js";

import { Doughnut, Line } from "react-chartjs-2";
import "./App.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

const BACKEND_URL = "https://your-backend-name.onrender.com";

const API = `${BACKEND_URL}/api/parking/latest`;
const HISTORY_API = `${BACKEND_URL}/api/parking/history`;
const SENSOR_API = `${BACKEND_URL}/api/sensors/latest`;
const REPORT_API = `${BACKEND_URL}/api/parking/report`;

function App() {
  const [parking, setParking] = useState(null);
  const [history, setHistory] = useState([]);
  const [sensorData, setSensorData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [connectionStatus, setConnectionStatus] = useState("checking");
  const [lastSuccessfulFetch, setLastSuccessfulFetch] = useState(null);

  const [activities, setActivities] = useState([]);
  const previousActivitySlotsRef = useRef(null);

  // Parking usage report states
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(true);
  const [reportError, setReportError] = useState("");

  const [activeMenu, setActiveMenu] = useState("dashboard");

  // Live notification states
  const [notification, setNotification] = useState(null);
  const previousSlotsRef = useRef(null);

  // Automatically highlight sidebar item while scrolling
  useEffect(() => {
    const sections = [
      "dashboard",
      "live-parking",
      "sensors",
      "alerts",
      "analytics"
    ];

    const handleScroll = () => {
      let currentSection = "dashboard";

      sections.forEach((sectionId) => {
        const element = document.getElementById(sectionId);

        if (element) {
          const position = element.getBoundingClientRect().top;

          if (position <= 180) {
            currentSection = sectionId;
          }
        }
      });

      setActiveMenu(currentSection);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Detect changes in parking slot status and create live notifications
  useEffect(() => {
    if (!parking?.slots) return;

    const currentSlots = parking.slots.map(Number);
    const previousSlots = previousSlotsRef.current;

    // Skip notifications during the initial data load.
    if (previousSlots !== null) {
      const changes = [];

      currentSlots.forEach((status, index) => {
        const wasOccupied = Number(previousSlots[index]) === 1;
        const isOccupied = status === 1;

        if (wasOccupied !== isOccupied) {
          changes.push(
            isOccupied
              ? `Slot ${index + 1}: Vehicle detected`
              : `Slot ${index + 1}: Now available`
          );
        }
      });

      if (changes.length > 0) {
        setNotification({
          title: "Parking Status Updated",
          message: changes.join(" • "),
          type: "info"
        });
      }
    }

    previousSlotsRef.current = currentSlots;
  }, [parking]);

  // Record parking-slot changes in the Recent Activity timeline.
  useEffect(() => {
    if (!parking?.slots) return;

    const currentSlots = parking.slots.map(Number);
    const previousSlots = previousActivitySlotsRef.current;

    // Use the first successful reading as the baseline.
    if (previousSlots === null) {
      previousActivitySlotsRef.current = currentSlots;
      return;
    }

    const newActivities = [];

    currentSlots.forEach((status, index) => {
      if (status !== previousSlots[index]) {
        const isOccupied = status === 1;

        newActivities.push({
          id: `${Date.now()}-${index}`,
          title: `Slot ${index + 1} – ${
            isOccupied ? "Vehicle Detected" : "Now Available"
          }`,
          description: isOccupied
            ? "Parking slot occupied"
            : "Vehicle exited",
          time: new Date().toLocaleTimeString(),
          type: isOccupied ? "occupied" : "available"
        });
      }
    });

    if (newActivities.length > 0) {
      setActivities(prev =>
        [...newActivities, ...prev].slice(0, 10)
      );
    }

    previousActivitySlotsRef.current = currentSlots;
  }, [parking]);

  // Automatically dismiss notification after 5 seconds
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [notification]);

  // Sidebar navigation
  const navigateTo = (sectionId) => {
    setActiveMenu(sectionId);

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  // Fetch parking, history and sensor data
  async function fetchParkingData() {
    try {
      const [
        latestResponse,
        historyResponse,
        sensorResponse
      ] = await Promise.all([
        fetch(API),
        fetch(HISTORY_API),
        fetch(SENSOR_API)
      ]);

      if (
        !latestResponse.ok ||
        !historyResponse.ok ||
        !sensorResponse.ok
      ) {
        throw new Error("Unable to connect to parking server");
      }

      const latest = await latestResponse.json();
      const records = await historyResponse.json();
      const sensors = await sensorResponse.json();

      setParking(latest);
      setHistory(records);
      setSensorData(sensors);
      setError("");
      setConnectionStatus("connected");
      setLastSuccessfulFetch(new Date());

    } catch (err) {
      setError(err.message);
      setConnectionStatus("disconnected");
    } finally {
      setLoading(false);
    }
  }

  // Fetch parking usage report
  async function fetchReportData() {
    try {
      const response = await fetch(REPORT_API);

      if (!response.ok) {
        throw new Error("Unable to fetch parking usage report");
      }

      const data = await response.json();

      setReportData(data);
      setReportError("");

    } catch (err) {
      setReportError(err.message);
    } finally {
      setReportLoading(false);
    }
  }

  // Automatic parking data refresh every 16 seconds
  useEffect(() => {
    fetchParkingData();

    const timer = setInterval(fetchParkingData, 16000);

    return () => clearInterval(timer);
  }, []);

  // Refresh parking usage report every 60 seconds
  useEffect(() => {
    fetchReportData();

    const timer = setInterval(fetchReportData, 60000);

    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <h2 className="loading">
        Loading Parking Dashboard...
      </h2>
    );
  }

  const occupied = parking?.occupied ?? 0;
  const available = parking?.available ?? 0;
  const percentage = parking?.occupancyPercentage ?? 0;

  // Alert generation
  const alerts = [];

  if (parking?.occupied === 4) {
    alerts.push({
      type: "critical",
      title: "Parking Full",
      message: "All four parking slots are occupied.",
      icon: "🚨"
    });
  }

  if (
    parking?.occupied >= 3 &&
    parking?.occupied < 4
  ) {
    alerts.push({
      type: "warning",
      title: "High Parking Occupancy",
      message: `${parking.occupied} out of 4 parking slots are occupied.`,
      icon: "⚠️"
    });
  }

  if (parking?.available > 0) {
    alerts.push({
      type: "success",
      title: "Parking Spaces Available",
      message: `${parking.available} parking slots are currently available.`,
      icon: "🅿️"
    });
  }

  sensorData?.sensors?.forEach((distance, index) => {
    if (
      !Number.isFinite(Number(distance)) ||
      Number(distance) >= 999 ||
      Number(distance) < 0
    ) {
      alerts.push({
        type: "critical",
        title: `Sensor ${index + 1} Error`,
        message: `Sensor ${index + 1} is not returning a valid distance reading.`,
        icon: "📡"
      });
    }
  });

  // Parking analytics
  const averageOccupancy = history.length
    ? Math.round(
        history.reduce(
          (sum, item) => sum + Number(item.percentage || 0),
          0
        ) / history.length
      )
    : 0;

  const peakOccupancy = history.length
    ? Math.max(
        ...history.map(item => Number(item.percentage || 0))
      )
    : 0;

  const lowestOccupancy = history.length
    ? Math.min(
        ...history.map(item => Number(item.percentage || 0))
      )
    : 0;

  const totalRecords = history.length;

  const peakOccupiedSlots = history.length
    ? Math.max(
        ...history.map(item => Number(item.occupied || 0))
      )
    : 0;

  // Doughnut chart
  const doughnutData = {
    labels: ["Occupied", "Available"],
    datasets: [{
      data: [occupied, available],
      backgroundColor: ["#ef4444", "#22c55e"],
      borderWidth: 0
    }]
  };

  // Occupancy history chart
  const lineData = {
    labels: history.map((item) =>
      new Date(item.time).toLocaleTimeString()
    ),

    datasets: [{
      label: "Occupied Slots",
      data: history.map((item) => item.occupied),
      borderColor: "#6366f1",
      backgroundColor: "rgba(99,102,241,0.15)",
      fill: true,
      tension: 0.4
    }]
  };

  // Smart slot recommendation
  const recommendedSlot = parking?.slots?.findIndex(
    (slot) => Number(slot) === 0
  );

  // Parking report values
  const reportSessions = Number(
    reportData?.totalParkingSessions ?? 0
  );

  const reportAverage = Number(
    reportData?.averageOccupancy ?? 0
  );

  const reportPeak = Number(
    reportData?.peakOccupancy ?? 0
  );

  const mostUsedSlot = reportData?.mostUsedSlot ?? null;

  const slotUsage = reportData?.slotUsage ?? [];

  const maximumSlotSessions = Math.max(
    1,
    ...slotUsage.map(item => Number(item.sessions || 0))
  );

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h2>
          Park<span>Smart</span>
        </h2>

        <p className="menu-title">MAIN MENU</p>

        <button
          type="button"
          className={`menu ${activeMenu === "dashboard" ? "active" : ""}`}
          onClick={() => navigateTo("dashboard")}
        >
          Dashboard
        </button>

        <button
          type="button"
          className={`menu ${activeMenu === "live-parking" ? "active" : ""}`}
          onClick={() => navigateTo("live-parking")}
        >
          Live Parking
        </button>

        <button
          type="button"
          className={`menu ${activeMenu === "analytics" ? "active" : ""}`}
          onClick={() => navigateTo("analytics")}
        >
          Analytics
        </button>

        <button
          type="button"
          className={`menu ${activeMenu === "sensors" ? "active" : ""}`}
          onClick={() => navigateTo("sensors")}
        >
          Sensor Monitoring
        </button>

        <button
          type="button"
          className={`menu ${activeMenu === "alerts" ? "active" : ""}`}
          onClick={() => navigateTo("alerts")}
        >
          Alerts
        </button>

        <div className="sidebar-bottom">
          <p>SMART PARKING SYSTEM</p>
          <small>ESP32 • ThingSpeak • IoT</small>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        {/* LIVE NOTIFICATION POPUP */}
        {notification && (
          <div
            className={`notification-toast ${notification.type}`}
            role="status"
            aria-live="polite"
          >
            <div className="notification-icon">
              <span>🔔</span>
            </div>

            <div className="notification-content">
              <strong>{notification.title}</strong>
              <p>{notification.message}</p>
            </div>

            <button
              type="button"
              className="notification-close"
              aria-label="Dismiss notification"
              onClick={() => setNotification(null)}
            >
              ×
            </button>
          </div>
        )}

        {/* HEADER */}
        <header className="topbar" id="dashboard">

          <div>
            <h1>Parking Dashboard</h1>
            <p>Real-time parking space monitoring</p>
          </div>

          <div className="live">
            <span></span>
            LIVE MONITORING
          </div>

        </header>

        {error && (
          <div className="error">{error}</div>
        )}

        {/* PARKING STATISTICS */}
        <section className="stats">

          <div className="stat-card">
            <p>Total Capacity</p>
            <h2>4</h2>
            <small>Parking spaces</small>
          </div>

          <div className="stat-card">
            <p>Occupied Slots</p>
            <h2 className="red">{occupied}</h2>
            <small>Currently in use</small>
          </div>

          <div className="stat-card">
            <p>Available Slots</p>
            <h2 className="green">{available}</h2>
            <small>Ready for parking</small>
          </div>

          <div className="stat-card">
            <p>Occupancy Rate</p>
            <h2>{percentage}%</h2>
            <small>Current utilization</small>
          </div>

        </section>

        {/* LIVE PARKING */}
        <section className="section" id="live-parking">

          <div className="section-heading">
            <h2>Live Parking Status</h2>
            <span>4 monitored slots</span>
          </div>

          <div className="slots">

            {parking?.slots?.map((status, index) => (
              <div
                className={`slot-card ${Number(status) === 1 ? "occupied" : "available"}`}
                key={index}
              >

                <div className="slot-icon">
                  {Number(status) === 1 ? "🚗" : "🅿️"}
                </div>

                <h3>Slot {index + 1}</h3>

                <strong>
                  {Number(status) === 1 ? "OCCUPIED" : "AVAILABLE"}
                </strong>

                <p>
                  {Number(status) === 1
                    ? "Vehicle detected"
                    : "Space is free"}
                </p>

              </div>
            ))}

          </div>

        </section>

        {/* PARKING CHARTS */}
        <section className="charts">

          <div className="chart-card">

            <h2>Parking Distribution</h2>

            <div className="doughnut">
              <Doughnut
                data={doughnutData}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "bottom"
                    }
                  }
                }}
              />
            </div>

          </div>

          <div className="chart-card">

            <h2>Occupancy History</h2>

            <div className="line-chart">
              <Line
                data={lineData}
                options={{
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      min: 0,
                      max: 4,
                      ticks: {
                        stepSize: 1
                      }
                    }
                  }
                }}
              />
            </div>

          </div>

        </section>

        {/* SENSOR MONITORING */}
        <section className="sensor-section" id="sensors">

          <div className="section-heading">
            <h2>Ultrasonic Sensor Monitoring</h2>
            <span>Live distance measurements</span>
          </div>

          <div className="sensor-grid">

            {sensorData?.sensors?.map((distance, index) => {

              const numericDistance = Number(distance);

              const validReading =
                Number.isFinite(numericDistance) &&
                numericDistance >= 0 &&
                numericDistance < 999;

              const isOccupied =
                validReading && numericDistance <= 100;

              return (
                <div className="sensor-card" key={index}>

                  <div className="sensor-card-top">

                    <h3>Sensor {index + 1}</h3>

                    <span className={
                      validReading
                        ? "sensor-online"
                        : "sensor-error"
                    }>
                      {validReading
                        ? "● READING RECEIVED"
                        : "● NO ECHO"}
                    </span>

                  </div>

                  <div className="sensor-distance">
                    {validReading
                      ? numericDistance.toFixed(1)
                      : "--"}
                    <span> cm</span>
                  </div>

                  <p className="sensor-slot">
                    Parking Slot {index + 1}
                  </p>

                  <div className="sensor-progress">

                    <div
                      className={
                        validReading
                          ? isOccupied
                            ? "sensor-fill occupied-fill"
                            : "sensor-fill available-fill"
                          : "sensor-fill"
                      }
                      style={{
                        width: validReading
                          ? `${Math.min(numericDistance, 200) / 200 * 100}%`
                          : "0%"
                      }}
                    ></div>

                  </div>

                  <div className={
                    !validReading
                      ? "sensor-status sensor-error"
                      : isOccupied
                        ? "sensor-status sensor-occupied"
                        : "sensor-status sensor-available"
                  }>

                    {!validReading
                      ? "Check sensor connection"
                      : isOccupied
                        ? "Vehicle detected"
                        : "Parking space available"}

                  </div>

                </div>
              );

            })}

          </div>

          <div className="sensor-note">
            <strong>Detection threshold:</strong> A distance of
            100 cm or less indicates an occupied parking slot.
            A reading of 999 cm indicates that no echo was received.
          </div>

        </section>

        {/* ALERT MANAGEMENT */}
        <section className="alert-section" id="alerts">

          <div className="section-heading">
            <h2>Alert Management Centre</h2>
            <span>{alerts.length} active alerts</span>
          </div>

          <div className="alert-summary">

            <div>
              <h3>{alerts.length}</h3>
              <p>Active Notifications</p>
            </div>

            <div>
              <h3>
                {alerts.filter(a => a.type === "critical").length}
              </h3>
              <p>Critical Alerts</p>
            </div>

            <div>
              <h3>
                {alerts.filter(a => a.type === "warning").length}
              </h3>
              <p>Warnings</p>
            </div>

            <div>
              <h3>
                {alerts.filter(a => a.type === "success").length}
              </h3>
              <p>Information</p>
            </div>

          </div>

          <div className="alert-list">

            {alerts.length === 0 ? (

              <div className="no-alerts">
                <span>✓</span>
                <h3>All Systems Normal</h3>
                <p>No active parking alerts detected.</p>
              </div>

            ) : (

              alerts.map((alert, index) => (

                <div
                  className={`alert-item ${alert.type}`}
                  key={`${alert.title}-${index}`}
                >

                  <div className="alert-icon">
                    {alert.icon}
                  </div>

                  <div className="alert-content">
                    <h3>{alert.title}</h3>
                    <p>{alert.message}</p>
                  </div>

                  <span className="alert-label">
                    {alert.type.toUpperCase()}
                  </span>

                </div>

              ))

            )}

          </div>

        </section>

        {/* ADVANCED ANALYTICS */}
        <section className="analytics-section" id="analytics">

          <div className="section-heading">
            <h2>Advanced Parking Analytics</h2>
            <span>Based on available cloud records</span>
          </div>

          <div className="analytics-grid">

            <div className="analytics-card">
              <span className="analytics-icon">📊</span>
              <p>Average Occupancy</p>
              <h2>{averageOccupancy}%</h2>
              <small>Across retrieved records</small>
            </div>

            <div className="analytics-card">
              <span className="analytics-icon">📈</span>
              <p>Peak Occupancy</p>
              <h2>{peakOccupancy}%</h2>
              <small>Highest recorded utilization</small>
            </div>

            <div className="analytics-card">
              <span className="analytics-icon">🅿️</span>
              <p>Lowest Occupancy</p>
              <h2>{lowestOccupancy}%</h2>
              <small>Lowest recorded utilization</small>
            </div>

            <div className="analytics-card">
              <span className="analytics-icon">📁</span>
              <p>Total Records</p>
              <h2>{totalRecords}</h2>
              <small>Retrieved from ThingSpeak</small>
            </div>

          </div>

          <div className="chart-card analytics-insight">

            <h2>Smart Parking Insights</h2>

            <p>
              Average utilization is
              <strong> {averageOccupancy}% </strong>
              across the retrieved records.
            </p>

            <p>
              The highest recorded occupancy was
              <strong> {peakOccupancy}%</strong>,
              with {peakOccupiedSlots} occupied slots.
            </p>

            <p>
              The lowest recorded occupancy was
              <strong> {lowestOccupancy}%</strong>.
            </p>

            <p>
              {averageOccupancy >= 75
                ? "High average demand detected in the retrieved records."
                : averageOccupancy >= 40
                  ? "Moderate parking utilization detected."
                  : "Low average parking utilization detected."}
            </p>

          </div>

        </section>

        {/* PARKING USAGE REPORT */}
        <section className="usage-report-section" id="usage-report">

          <div className="section-heading">
            <div>
              <h2>Parking Usage Report</h2>
              <p className="usage-report-subtitle">
                Long-term parking utilization insights
              </p>
            </div>

            <span className="report-live-status">
              CLOUD DATA
            </span>
          </div>

          {reportLoading ? (

            <div className="report-message">
              Loading parking usage report...
            </div>

          ) : reportError ? (

            <div className="report-message report-error">
              {reportError}
            </div>

          ) : reportData ? (

            <>
              <div className="usage-report-grid">

                <div className="usage-report-card">
                  <div className="report-card-top">
                    <span className="report-icon sessions-icon">↗</span>
                    <span className="report-label">TOTAL SESSIONS</span>
                  </div>

                  <h2>{reportSessions}</h2>
                  <p>Recorded parking entries</p>
                </div>

                <div className="usage-report-card">
                  <div className="report-card-top">
                    <span className="report-icon average-icon">%</span>
                    <span className="report-label">AVERAGE OCCUPANCY</span>
                  </div>

                  <h2>{reportAverage}%</h2>
                  <p>Average parking utilization</p>
                </div>

                <div className="usage-report-card">
                  <div className="report-card-top">
                    <span className="report-icon slot-icon-report">P</span>
                    <span className="report-label">MOST USED SLOT</span>
                  </div>

                  <h2>
                    {mostUsedSlot
                      ? `Slot ${mostUsedSlot}`
                      : "No data yet"}
                  </h2>

                  <p>
                    {mostUsedSlot
                      ? `${reportData.mostUsedSlotSessions ?? 0} recorded entries`
                      : "Waiting for parking records"}
                  </p>
                </div>

                <div className="usage-report-card">
                  <div className="report-card-top">
                    <span className="report-icon peak-icon">↑</span>
                    <span className="report-label">PEAK PARKING USAGE</span>
                  </div>

                  <h2>{reportPeak}%</h2>
                  <p>Highest recorded occupancy</p>
                </div>

              </div>

              <div className="slot-usage-card">

                <div className="slot-usage-heading">
                  <div>
                    <h3>Individual Slot Utilization</h3>
                    <p>Recorded entries for each parking slot</p>
                  </div>

                  <span>4 SLOTS</span>
                </div>

                {slotUsage.length > 0 ? (

                  <div className="slot-usage-list">

                    {slotUsage.map((item, index) => {

                      const sessions = Number(item.sessions || 0);

                      const barWidth =
                        (sessions / maximumSlotSessions) * 100;

                      return (
                        <div className="slot-usage-item" key={item.slot ?? index}>

                          <div className="slot-usage-info">
                            <strong>Slot {item.slot}</strong>
                            <span>{sessions} sessions</span>
                          </div>

                          <div className="slot-usage-track">
                            <div
                              className="slot-usage-fill"
                              style={{
                                width: `${barWidth}%`
                              }}
                            ></div>
                          </div>

                        </div>
                      );
                    })}

                  </div>

                ) : (

                  <div className="report-message">
                    No slot usage records available yet.
                  </div>

                )}

                <div className="report-footer">
                  <span>
                    Records analyzed: {reportData.recordsAnalyzed ?? 0}
                  </span>

                  <span>
                    Automatically updated every 60 seconds
                  </span>
                </div>

              </div>
            </>

          ) : (

            <div className="report-message">
              No parking usage report is available yet.
            </div>

          )}

        </section>

        {/* RECOMMENDATION AND SYSTEM STATUS */}
        <section className="bottom-grid">

          <div className="chart-card">
            <h2>Smart Slot Recommendation</h2>

            {recommendedSlot === -1 ||
             recommendedSlot === undefined ? (

              <div className="recommendation full">
                Parking is currently full. No available slots.
              </div>

            ) : (

              <div className="recommendation">
                Recommended: Slot {recommendedSlot + 1}
              </div>

            )}

          </div>

          <div className="chart-card">
            <h2>System Status</h2>

            <div className="system-status-card">
              <div className="status-list">

                <div className="status-row">
                  <div className="status-label">
                    <span className={`status-dot ${connectionStatus}`}></span>
                    <span>Backend Connection</span>
                  </div>

                  <span className={`status-value ${connectionStatus}`}>
                    {connectionStatus === "connected"
                      ? "Connected"
                      : connectionStatus === "disconnected"
                        ? "Disconnected"
                        : "Checking"}
                  </span>
                </div>

                <div className="status-row">
                  <div className="status-label">
                    <span className="status-dot neutral"></span>
                    <span>Last Data Update</span>
                  </div>

                  <span className="status-value">
                    {lastSuccessfulFetch
                      ? lastSuccessfulFetch.toLocaleTimeString()
                      : "Waiting..."}
                  </span>
                </div>

                <div className="status-row">
                  <div className="status-label">
                    <span className="status-dot connected"></span>
                    <span>Auto Refresh</span>
                  </div>

                  <span className="status-value connected">Active</span>
                </div>

              </div>
            </div>
          </div>

        </section>

        {/* RECENT ACTIVITY TIMELINE */}
        <section className="activity-card" id="activity">

          <div className="activity-header">
            <div>
              <h2>Recent Activity</h2>
              <p>Latest parking slot updates</p>
            </div>

            <span className="activity-count">
              {activities.length} Events
            </span>
          </div>

          <div className="activity-list">

            {activities.length === 0 ? (

              <div className="activity-empty">
                <span>No recent activity</span>
                <p>Parking events will appear here automatically.</p>
              </div>

            ) : (

              activities.map(activity => (

                <div className="activity-item" key={activity.id}>

                  <div className={`activity-icon ${activity.type}`}>
                    {activity.type === "occupied" ? "↗" : "✓"}
                  </div>

                  <div className="activity-details">
                    <strong>{activity.title}</strong>
                    <span>{activity.description}</span>
                  </div>

                  <time>{activity.time}</time>

                </div>

              ))

            )}

          </div>

        </section>

      </main>

    </div>
  );
}

export default App;
