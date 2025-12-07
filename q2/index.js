const express = require("express")
const app = express();

// Each log entry will have the following intended structure:
// ``` json
// {
//   "timestamp": number,        // ms since epoch
//   "component": "battery" | "motor" | "gps",
//   "value": number
// }
// ```


// Approach
// I used the express api to get the log from the post/get request. I do input validation by first checking the type of all the fields and checking if particular fields (such as the component) follow the required format of being either battery, motor or gps
// I throw meaningful errors via the res.status by HTTP 400 errors as bad request when presented with invalid entry formats
// For the get request, i extract the data stored in place from the array. 
// Logic for this, i go thru each object in the array, i count the number of each component eg battery, motor, gps and increment them. I also find the min and max by just using a for loop and iterating thru the values. Firstly i set the max and min value to the first comp values and then use math operators to update them.

const storedData = [];

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.post("/logs/upload", (req, res) => {
  res.send("POST received!");
  const logs = req.body;

  logs.forEach((entry, index) => {
    if (!entry.timestamp || !entry.component || !entry.value) {
        return res.status(400).json({error: `Log entry at index ${index} is missing required fields: timestamp, component, value`,});
    };
    
    if (typeof entry.timestamp !== "number") {
        // checking type of timestamp
      return res.status(400).json({
        error: `Invalid timestamp at index ${i}: must be a number`,
      });
    }

    if (typeof entry.component !== "string" ||
        entry.component !== "battery" ||
        entry.component !== "motor" ||
        entry.component !== "gps"
    ) {
        // checking type of compoenent
        // checking if the compoenent is one of the described ones
      return res.status(400).json({
        error: `Invalid component at index ${i}: must be a string`,
      });
    }

    if (typeof entry.value !== "number" || Number.isNaN(entry.value)) {
      return res.status(400).json({
        error: `Invalid value at index ${i}: must be a valid number`,
      });
    }

    // pass all type validation, then store the entry in an array
    storedData.push(entry)
  })
  
  return res.status(200).json({
    message: "Logs processed successfully",
    validCount: storedData.length,
    storedData,
  });

});


app.get("/logs/summary", (req, res) => {
  // no 
    if (storedData.length === 0) {
      return res.status(200).json({
        count: 0,
        components: {},
        latest: null,
      });
    }

    // Initialize stats structure
    const components = {
      battery: { min: null, max: null, sum: 0, count: 0 },
      motor:   { min: null, max: null, sum: 0, count: 0 },
      gps:     { min: null, max: null, sum: 0, count: 0 },
    };

    let latest = storedLogs[0];

    for (const log of storedData) {
      const comp = log.component;

      // Update latest event
      if (log.timestamp > latest.timestamp) {
        latest = log;
      }

      // Update component stats
      const stats = components[comp];
      stats.count++;
      stats.sum += log.value;

      if (log.value < stats.min) stats.min = log.value;
      if (log.value > stats.max) stats.max = log.value;
    }

    // Build final cleaned stats object
    const resultComponents = {};

    for (const comp of Object.keys(components)) {
      const c = components[comp];
      if (c.count > 0) {
        resultComponents[comp] = {
          min: c.min,
          max: c.max,
          avg: Number(c.sum / c.count),
          count: c.count,
        };
      }
    }

    return res.status(200).json({
      count: storedLogs.length,
      components: resultComponents,
      latest,
    });
});

const port = 3000;
app.listen(port, () => {
  console.log("server on");
});
