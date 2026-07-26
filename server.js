// Local dev server — imports the Express app from api/index.js
const app = require('./api/index');

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`⏰ YouTube Alarm Clock running at http://localhost:${PORT}`);
});
