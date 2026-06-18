import { Sequelize } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sqliteStorage = process.env.SQLITE_STORAGE || path.join(__dirname, '../database.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: sqliteStorage,
  logging: false,
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('✅ SQLite Connected and synced');
    return sequelize;
  } catch (error) {
    console.error(`❌ Error connecting to SQLite: ${error.message}`);
    process.exit(1);
  }
};

export { sequelize };
export default connectDB;
