const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create the connection instance
// It looks for DB_NAME, DB_USER, DB_PASS, and DB_HOST in your .env file
const sequelize = new Sequelize(
  process.env.DB_NAME || 'placement_pilot', 
  process.env.DB_USER || 'postgres', 
  process.env.DB_PASS || 'your_password', 
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'postgres',
    logging: false, 
  }
);

const connectDB = async () => {
  try {
    // 1. Authenticate the connection
    await sequelize.authenticate();
    console.log(' PostgreSQL Connected (Sequelize)...');

    // 2. Sync Models (This creates the tables in pgAdmin automatically!)
    // 'alter: true' updates tables if you change your models without deleting data.
    await sequelize.sync({ alter : true });
    console.log('📊 Database tables synced successfully.');
    
  } catch (error) {
    console.error(` PostgreSQL Connection Error: ${error.message}`);
    process.exit(1);
  }
};


module.exports = { connectDB, sequelize };