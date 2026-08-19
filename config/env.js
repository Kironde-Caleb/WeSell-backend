import dotenv from "dotenv";
dotenv.config();

export const env = {
  dbName: process.env.DB_NAME,
  dbHost: process.env.DB_HOST,
  dbUser: process.env.DB_USER,
  dbPassword: process.env.DB_PASSWORD,
  dbPort: process.env.DB_PORT,
  appPort: process.env.APP_PORT,
  jwtSecretKey: process.env.JWT_SECRET_KEY,
  userTime: process.env.JWT_EXPIRES_IN,
};
