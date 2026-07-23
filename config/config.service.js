import dotenv from 'dotenv';
import {resolve} from 'node:path';

const envPath={
    development:"dev.env",
    production:"prod.env",
}

dotenv.config({ path: resolve(`./config/${envPath.development}`) });

export const NODE_ENV = process.env.NODE_ENV || 'development';
export const PORT = process.env.PORT || 5000;
export const DB_URI = process.env.DB_URI ;
export const SALT_ROUND = process.env.SALT_ROUND || 12;
export const ENC_KEY = process.env.ENC_KEY
export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET
export const ACCESS_TOKEN_EXPIRATION = process.env.ACCESS_TOKEN_EXPIRATION || 3600;