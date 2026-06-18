import { Sequelize } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';
import { sequelize } from './config/database.js';

(async () => {
  try {
    await sequelize.authenticate();
    const [results] = await sequelize.query("PRAGMA table_info('students');");
    console.log(results.map((r) => r.name));
    await sequelize.close();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
