

const express = require('express');
const cors = require('cors');
const path = require('path');

const coursesRouter = require('./routes/cour');
const uploadRouter = require('./routes/upload');

const app = express();
const PORT = 3000;

// Middleware used, cors bah y5ali ay origin yconnecte l da server, we're serving everyone
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Swalah pdf bah njib w nedi
app.use('/pdf', express.static(path.join(__dirname, 'pdf')));
// Routes
app.use('/courses', coursesRouter);
app.use('/upload', uploadRouter);

// Health check, to check if everything is okay
app.get('/health', (req, res) => res.json({ status: 'ok' }));


app.use((err, req, res, next) => {
  console.error("Server error:", err);
  
  // Check if headers have already been sent
  if (res.headersSent) {
    return next(err);
  }
  
  res.status(err.status || 500).json({ 
    error: err.message || 'Internal server error' 
  });
});

// Start server (ONLY ONE!)
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});



