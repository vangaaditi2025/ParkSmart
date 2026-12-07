# 🚗 ParkSmart – Smart Parking Assistance and Cloud Slot Monitoring System

<p align="center">
  ![IoT](https://img.shields.io/badge/IoT-Smart%20Parking-blue?style=for-the-badge)
  ![ESP32](https://img.shields.io/badge/ESP32-Hardware-black?style=for-the-badge&logo=espressif)
  ![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react)
  ![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs)
</p>

**An IoT-based smart parking solution that enables real-time vehicle detection, cloud-based parking monitoring, and intelligent parking analytics.**

---

## 🌐 Live Deployment

| Component | Platform | Link |
|---|---|---|
| 🖥️ Frontend | Vercel | https://park-smart-rouge.vercel.app/ |
| ⚙️ Backend | Render | [Backend API](https://parksmart-4wa4.onrender.com) |
| ☁️ Cloud Storage | ThingSpeak | ThingSpeak Cloud |

---

## 📌 Project Description

**ParkSmart** is a Smart Parking Assistance and Cloud Slot Monitoring System developed using Internet of Things (IoT) technology. It automates parking space monitoring by detecting vehicle presence and providing real-time information about parking slot availability.

The system uses an **ESP32 microcontroller integrated with four HC-SR04 ultrasonic sensors** to continuously monitor four individual parking slots. Based on the measured distance, each slot is automatically classified as occupied or available. Red and green LEDs provide visual indications of parking status.

The collected parking information and sensor readings are transmitted over Wi-Fi to **ThingSpeak Cloud**, where the data is stored in separate channels. A **Node.js and Express.js backend** retrieves the cloud data and provides REST API endpoints to the frontend.

The **React.js web dashboard** presents this information through an interactive interface featuring live parking status, sensor monitoring, graphical analytics, automated alerts, parking usage reports, and activity tracking.

By combining IoT hardware, cloud connectivity, backend APIs, and frontend visualization, ParkSmart provides a centralized solution for monitoring parking availability and understanding parking space utilization.

### 🎯 Project Objectives

- Automate parking slot detection using ultrasonic sensors.
- Monitor parking availability in real time.
- Transfer parking and sensor information to cloud storage.
- Provide a centralized dashboard for parking management.
- Analyze parking occupancy and individual slot usage.
- Generate alerts when parking conditions change.
- Improve visibility into parking space utilization through historical data.

---

## ✨ Key Features

### 🅿️ 1. Real-Time Parking Slot Monitoring
- Monitors four parking slots simultaneously.
- Detects vehicle presence using ultrasonic sensors.
- Automatically identifies occupied and available slots.
- Displays individual slot status through visual indicators.
- Provides automatic parking status updates.

### 📊 2. Interactive Parking Dashboard
- Displays total parking capacity.
- Shows occupied and available parking spaces.
- Calculates current occupancy percentage.
- Provides individual parking slot cards.
- Visualizes parking distribution using doughnut charts.
- Displays historical occupancy through line charts.

### ☁️ 3. IoT and Cloud Integration
- Integrates ESP32 with ThingSpeak Cloud.
- Uses separate channels for parking information and sensor telemetry.
- Uploads parking status and distance readings.
- Retrieves cloud data through backend APIs.
- Maintains historical parking records.

### 📡 4. Live Ultrasonic Sensor Monitoring
- Displays distance readings from all four sensors.
- Shows measurements in centimeters.
- Identifies vehicle detection based on the distance threshold.
- Displays sensor reading status.
- Helps identify invalid or missing sensor readings.

### 📈 5. Advanced Parking Analytics
- Calculates average parking occupancy.
- Identifies peak parking utilization.
- Displays the lowest recorded occupancy.
- Visualizes historical parking trends.
- Provides insights based on available cloud records.

### 🚨 6. Automated Alert Management
- Generates parking-full notifications.
- Identifies high parking occupancy.
- Displays available parking notifications.
- Detects invalid sensor readings.
- Provides live notifications when slot status changes.

### 📋 7. Parking Usage Reports
- Estimates total parking sessions from occupancy transitions.
- Calculates average occupancy.
- Identifies the most-used parking slot.
- Displays peak parking usage.
- Provides individual slot utilization statistics.

### 🧠 8. Smart Parking Recommendation
- Identifies an available parking slot.
- Recommends a suitable slot to the user.
- Displays a parking-full message when all slots are occupied.

### 🕒 9. Recent Activity Timeline
- Tracks parking slot status changes.
- Records vehicle detection events.
- Records when a parking slot becomes available.
- Displays the latest activity updates.

### 🔍 10. System Connectivity Monitoring
- Displays backend connection status.
- Shows the last successful data update.
- Indicates automatic refresh activity.
- Helps monitor the availability of the backend service.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| 🔌 Microcontroller | ESP32 |
| 📡 Sensors | HC-SR04 Ultrasonic Sensors |
| 💻 Programming Language | C++ |
| ☁️ Cloud Platform | ThingSpeak |
| 🎨 Frontend | React.js, HTML5, CSS3, JavaScript |
| ⚙️ Backend | Node.js, Express.js |
| 🔄 HTTP Requests | Axios, Fetch API |
| 📊 Data Visualization | Chart.js, React-Chartjs-2 |
| 🎯 Icons | Lucide React |
| 🧪 Simulation | Wokwi |
| 🖥️ Development Tools | VS Code |
| 🚀 Frontend Deployment | Vercel |
| 🌍 Backend Deployment | Render |
| 🔗 Version Control | Git and GitHub |

## 🏗️ System Architecture

```text
       Ultrasonic Sensors
                |
                v
           ESP32 Board
                |
                v
          Wi-Fi Network
                |
                v
         ThingSpeak Cloud
           /          \
          /            \
 Parking Channel    Sensor Channel
          \            /
           \          /
                v
       Node.js + Express
             Backend
                |
                v
           React.js
            Frontend
                |
                v
       ParkSmart Dashboard
```

## 🔧 Hardware Configuration

The project uses four ultrasonic sensors and eight LEDs to monitor four individual parking slots.

### 📍 ESP32 Pin Connections

| Component | ESP32 GPIO Pins |
|---|---|
| Ultrasonic Trigger Pins | 5, 19, 22, 25 |
| Ultrasonic Echo Pins | 18, 21, 23, 26 |
| 🟢 Green LEDs | 13, 27, 33, 17 |
| 🔴 Red LEDs | 14, 32, 16, 4 |

### 🚘 Parking Detection Logic

| Distance Reading | Parking Status |
|---|---|
| ≤ 100 cm | 🔴 Occupied |
| > 100 cm | 🟢 Available |
| 999 cm | ⚠️ No echo received |

**LED Indications:**
- 🟢 Green LED – Parking slot available.
- 🔴 Red LED – Parking slot occupied.

## ☁️ ThingSpeak Configuration

Two ThingSpeak channels store parking and sensor information separately.

### 🅿️ Parking Channel

| Field | Description |
|---|---|
| Field 1 | Slot 1 Status |
| Field 2 | Slot 2 Status |
| Field 3 | Slot 3 Status |
| Field 4 | Slot 4 Status |
| Field 5 | Occupied Slots |
| Field 6 | Available Slots |
| Field 7 | Occupancy Percentage |
| Field 8 | Parking Status |

### 📡 Sensor Channel

| Field | Description |
|---|---|
| Field 1 | Distance – Slot 1 |
| Field 2 | Distance – Slot 2 |
| Field 3 | Distance – Slot 3 |
| Field 4 | Distance – Slot 4 |

## 📁 Project Structure

```text
ParkSmart/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## 💻 Installation and Setup

### 📋 Prerequisites

- Node.js
- npm
- Git
- Visual Studio Code

### 1️⃣ Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ParkSmart
```

### 2️⃣ Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000

THINGSPEAK_CHANNEL_ID=your_parking_channel_id
THINGSPEAK_READ_API_KEY=your_parking_read_api_key

SENSOR_CHANNEL_ID=your_sensor_channel_id
SENSOR_READ_API_KEY=your_sensor_read_api_key
```

Start the backend:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### 3️⃣ Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

### 4️⃣ ESP32 Configuration

1. Open the ESP32 project in Wokwi or your Arduino development environment.
2. Configure the ultrasonic sensors and LED connections.
3. Add the ThingSpeak Write API keys to the ESP32 code.
4. Connect the ESP32 to Wi-Fi.
5. Upload and run the program.
6. Verify that parking and sensor readings are reaching ThingSpeak.

> 🔐 **Security:** Never upload private ThingSpeak API keys or backend `.env` credentials to GitHub.

## 🔗 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend health check |
| GET | `/api/parking/latest` | Latest parking status |
| GET | `/api/parking/history` | Historical parking data |
| GET | `/api/sensors/latest` | Latest sensor readings |
| GET | `/api/parking/report` | Parking usage analytics |

## 🚀 Deployment

ParkSmart is deployed using the following cloud platforms:

| Component | Platform |
|---|---|
| ⚛️ React Frontend | Vercel |
| ⚙️ Node.js Backend | Render |
| ☁️ Cloud Data Storage | ThingSpeak |

The deployed React frontend communicates with the Render backend, which retrieves parking and sensor information from ThingSpeak Cloud.

## 🔮 Future Enhancements

- 📱 Mobile application integration.
- 🔐 User authentication and administration.
- 📷 Automatic number plate recognition.
- 🎟️ QR-based parking reservations.
- 🅿️ Support for additional parking slots.
- 🤖 Machine learning-based parking demand prediction.
- 📊 Advanced parking availability forecasting.

## 👩‍💻 Project Information

| Detail | Description |
|---|---|
| Project Name | ParkSmart |
| Domain | Internet of Things and Web Development |
| Hardware | ESP32 and HC-SR04 Ultrasonic Sensors |
| Cloud Platform | ThingSpeak |
| Frontend | React.js |
| Backend | Node.js and Express.js |
| Deployment | Vercel and Render |

## 👩‍💻 Author

**Aditi Vanga**

Computer Science and Engineering

🔗 [GitHub Profile – vangaaditi2025](https://github.com/vangaaditi2025)

---

**🚗 ParkSmart – Making Parking Smarter Through IoT and Cloud Technology.**

⭐ If you find this project interesting, consider giving the repository a star!
