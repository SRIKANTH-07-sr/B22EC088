const express = require('express');
require('dotenv').config();
const app = express();
const { Log } = require('../logger/logger');

app.get('/test', async (req, res) => {
  try {
    // Simulate successful operation
    await Log('backend', 'info', 'route', 'Test route accessed');
    res.send('Test route OK');
  } catch (err) {
    await Log('backend', 'error', 'route', err.message);
    res.status(500).send('Logging failed');
  }
});

// Error handler middleware
app.use(async (err, req, res, next) => {
  await Log('backend', 'error', 'handler', err.message);
  res.status(500).send('Internal Server Error');
});

app.listen(3000, () => {
  Log('backend', 'info', 'service', 'Server started on port 3000');
  console.log('Server running on port 3000');
});

app.get('/', (req, res) => {
    res.send('Hello from node api');
});

// Example usage: Log an error event
try {
    // ...some code that may throw...
} catch (err) {
    Log('backend', 'error', 'handler', err.message)
        .then(res => console.log(res))
        .catch(logErr => console.error('Log error:', logErr.message));
}