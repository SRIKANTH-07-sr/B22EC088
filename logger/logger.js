const axios = require('axios');

function Log(stack, level, pkg, message) {
  if (!['backend', 'frontend'].includes(stack)) throw new Error('Invalid stack');
  if (!['debug', 'info', 'warn', 'error', 'fatal'].includes(level)) throw new Error('Invalid level');
  if (!['cache','controller','cron_job','db','domain','handler','repository','route','service'].includes(pkg)) {
    throw new Error('Invalid package');
  }
  if (typeof message !== 'string') throw new Error('Message must be a string');

  return axios.post('http://20.244.56.144/evaluation-service/logs', {
    stack,
    level,
    package: pkg,
    message
  }, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.ACCESS_TOKEN}`   // ✅ use env var
    }
  })
  .then(res => res.data)
  .catch(err => { throw err });
}

module.exports = { Log };
