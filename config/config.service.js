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

// TOKENS
export const ACCESS_TOKEN_USER_SECRET = process.env.ACCESS_TOKEN_USER_SECRET
export const ACCESS_TOKEN_USER_EXPIRATION = process.env.ACCESS_TOKEN_USER_EXPIRATION;
export const REFRESH_TOKEN_USER_SECRET=process.env.REFRESH_TOKEN_USER_SECRET
export const REFRESH_TOKEN_USER_EXPIRATION=process.env.REFRESH_TOKEN_USER_EXPIRATION

export const ACCESS_TOKEN_ADMIN_SECRET = process.env.ACCESS_TOKEN_ADMIN_SECRET
export const ACCESS_TOKEN_ADMIN_EXPIRATION = process.env.ACCESS_TOKEN_ADMIN_EXPIRATION ;
export const REFRESH_TOKEN_ADMIN_SECRET=process.env.REFRESH_TOKEN_ADMIN_SECRET
export const REFRESH_TOKEN_ADMIN_EXPIRATION=process.env.REFRESH_TOKEN_ADMIN_EXPIRATION

// GOOGLE OAUTH
export const CLIENT_ID=process.env.CLIENT_ID

// SENDING EMAILS
export const USER_EMAIL=process.env.USER_EMAIL
export const USER_PASS=process.env.USER_PASS

// WHITF LIST
export const WHITF_LIST=process.env.WHITF_LIST
// REDIS
export const REDIS_URI = process.env.REDIS_URI;
