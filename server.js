// Starts the server. `dotenv/config` must stay the first import, because other files read .env while loading.
import 'dotenv/config';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from './src/app.js';
import connectDB from './src/config/db.js';
import ensureAdmin from './src/database/seeders/seedAdmin.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Add it to your .env file.');
  process.exit(1);
}

// Fail at startup rather than at the first login. A number without a unit is refused,
// because the JWT library reads the text "3600" as 3600 milliseconds, not seconds.
const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
try {
  if (/^\d+$/.test(expiresIn)) throw new Error('add a unit, for example 3600s');
  jwt.sign({}, process.env.JWT_SECRET, { expiresIn });
} catch (err) {
  console.error(`JWT_EXPIRES_IN is not valid: ${err.message}`);
  process.exit(1);
}

const PORT = process.env.PORT || 5000;
// Shorter than the 10 seconds Docker waits before killing the process.
const SHUTDOWN_TIMEOUT_MS = 9000;

// On stop, take no new requests, let the running ones finish, then close the database.
function shutDownOnSignal(server) {
  const shutDown = function () {
    setTimeout(function () { process.exit(1); }, SHUTDOWN_TIMEOUT_MS).unref();
    server.close(async function () {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.once('SIGTERM', shutDown);
  process.once('SIGINT', shutDown);
}

connectDB()
  .then(ensureAdmin)
  .then(function () {
    // Express 5 calls this on failure too (for example when the port is already in use).
    const server = app.listen(PORT, function (err) {
      if (err) {
        console.error('Startup error:', err.message);
        process.exit(1);
      }
      console.log(`Server running on port ${PORT}`);
    });
    shutDownOnSignal(server);
  })
  .catch(function (err) {
    console.error('Startup error:', err.message);
    process.exit(1);
  });
