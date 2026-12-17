require('dotenv').config();
const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 5000;
const { app } = createApp();

app.listen(PORT, () => {
  console.log(`TaskPulse AI Backend running at http://localhost:${PORT}`);
});
