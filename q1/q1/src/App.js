import { useEffect, useState } from 'react';
import './App.css';
import telemetry_sample from './telemetry_sample.json'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import Box from '@mui/material/Box';
import { ThemeProvider } from '@mui/material/styles';

// Approach

// I am using UseEffect here to clean the data with the UseState hook so that whenever the data gets updated, it rerenders the components of this pages
// For the Corrupted String Values - (battery data cleaning), I noticed that some of them had percentage symbols. I used regex101 and did trial and error to find out which regex can match the 0-100% and then used .match to extract the required data
// I also interopolated values for fields that had null or undefined by using the prev valid values as fallback
// As for the rendering, I made use of ReCharts and Muix. I used ReCharts to do the formatting of the line chart and then used MUI for the simple box desgins for the current speed, battery and the motortemp

function App() {
  const [data, setData] = useState(telemetry_sample)


  useEffect(() => {
    const cleanNumber = (value) => {
      if (value === null || value === undefined) return null;
      const match = String(value).match(/(\d+(?:\.\d+)?)/);
      return match ? parseFloat(match[1]) : null;
    };

    const interpolate = (prev, curr) => (prev !== null ? prev : curr);

    const cleaned = [];
    telemetry_sample.forEach((entry, i) => {
      const prev = cleaned[i - 1] || {};
      
      // check if the data is null or undefined.
      let speed = cleanNumber(entry.speed);
      let battery = cleanNumber(entry.battery);
      let temp = cleanNumber(entry.motorTemp);

      //if the values are null then interpolate the data - which means I am using the previous valid value in place of it.
      if (speed == null) speed = interpolate(prev.speed, null);
      if (battery == null) battery = interpolate(prev.battery, null);
      if (temp == null) temp = interpolate(prev.temp, null);

      // spikes/dips in speed
      if (speed != null) {
        if (speed > 150) speed = prev.speed ?? null;
        if (
          prev.speed != null &&
          speed < prev.speed * 0.6
        ) {
          speed = prev.speed;
        }
      }

      // I am restricitng the value of the battery within the range
      if (battery != null && (battery < 0 || battery > 100)) {
        if (prev.battery !== null) {
          battery = prev.battery
        }
      }
      if (temp != null && (temp < 0 || temp > 120)) {
        if (prev.temp !== null) {
          temp = prev.temp
        }
      }

      // --- GPS CLEAN ---
      const gps = entry.gps && !isNaN(entry.gps.lat) && !isNaN(entry.gps.lng)
        ? { lat: entry.gps.lat, lng: entry.gps.lng }
        : prev.gps ?? null;

      cleaned.push({
        timestamp: new Date(entry.timestamp),
        speed,
        battery,
        motorTemp: temp,
        gps,
      });
    });

    setData(cleaned);
  }, []);

  if (data.length === 0) return <p>Loading telemetry...</p>;

  const latest = data[data.length - 1];


  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2>Dashboard</h2>

      <div style={{ display: "flex", gap: "40px", marginBottom: "20px" }}>
      <ThemeProvider
            theme={{
              palette: {
                primary: {
                  main: '#007FFF',
                  dark: '#0066CC',
                },
              },
            }}
          >
          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: 1,
              bgcolor: 'primary.main',
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              '&:hover': {
                bgcolor: 'primary.dark',
              },
            }}
          >
          <div>
            <strong>Speed:</strong>
            <p>{latest.speed} km/h</p>
          </div>
          </Box>
          </ThemeProvider>
        
      <ThemeProvider
            theme={{
              palette: {
                primary: {
                  main: '#007FFF',
                  dark: '#0066CC',
                },
              },
            }}
          >
          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: 1,
              bgcolor: 'primary.main',
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              '&:hover': {
                bgcolor: 'primary.dark',
              },
            }}
          >
          <div>
            <strong>Battery:</strong>
            <p>{latest.battery}%</p>
          </div>
          </Box>
          </ThemeProvider>


      <ThemeProvider
            theme={{
              palette: {
                primary: {
                  main: '#007FFF',
                  dark: '#0066CC',
                },
              },
            }}
          >
          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: 1,
              bgcolor: 'primary.main',
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              '&:hover': {
                bgcolor: 'primary.dark',
              },
            }}
          >
          <div>
            <strong>Motor Temp:</strong>
            <p style={{ color: latest.motorTemp > 90 ? "red" : "black" }}>
              {latest.motorTemp}°C
            </p>
          </div>
          </Box>
          </ThemeProvider>
      </div>

      <LineChart width={800} height={400} data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="timestamp" />
        <YAxis dataKey="speed" />
        <Tooltip />
        <Line type="monotone" dataKey="speed" stroke="#1e88e5" strokeWidth={2} />
      </LineChart>
    </div>
  );
}

export default App;
