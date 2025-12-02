import { useEffect, useState } from 'react';
import './App.css';
import telemetry_sample from './telemetry_sample.json'

// Approach

// I am using UseEffect here to clean the data with the UseState hook so that whenever the data gets updated, it rerenders the components of this pages
// For the Corrupted String Values - (battery data cleaning), I noticed that some of them had percentage symbols. I used regex101 and did trial and error to find out which regex can match the 0-100% and then used .match to extract the required data
// 

function App() {
  const [data, setData] = useState(telemetry_sample)


  useEffect(() => {

    const cleaningData = () => {
      const speedRegex = /(100(?:\.\d{1,2})?|[1-9]?\d(?:\.\d{1,2})?)/;


      const normalised = telemetry_sample.map((entry) => {
        const value = String(entry.battery);
        const match = value.match(speedRegex);

        return {
          timestamp: new Date(entry.timestamp),     
          speed: Number(entry.speed),               
          battery: match ? parseFloat(match[0]) : null,       
          motorTemp: parseFloat(entry.motor_temp),  
          gps: entry.gps
          ? {lat: entry.gps.lat, lng: entry.gps.lng}
          : null 
        }
      })

      console.log(normalised)

    }
    cleaningData()

    console.log(data)
  }, [])


  return (
    <div className="App">
      Hello world
    </div>
  );
}

export default App;
