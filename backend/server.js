require('dotenv').config();
const connectDatabase = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

connectDatabase(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/serviqo')
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Serviqo API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
