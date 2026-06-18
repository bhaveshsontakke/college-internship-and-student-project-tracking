import connectDB from './config/database.js';
import './routes/auth.js';
import './routes/students.js';
import './routes/projects.js';
import './routes/tasks.js';

const main = async () => {
  const sequelize = await connectDB();
  const [results] = await sequelize.query("PRAGMA table_info('students');");
  console.log('students columns:', results.map((r) => r.name));
  await sequelize.close();
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
