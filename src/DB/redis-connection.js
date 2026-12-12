import { createClient } from "redis";
import { REDIS_URI } from "../../config/config.service.js";

export const redisClient = REDIS_URI
  ? createClient({
      url: REDIS_URI,
      socket: { reconnectStrategy: false },
    })
  : null;

if (redisClient) {
  redisClient.on("error", (err) => {
    console.log("Redis Client Error:", err.message);
  });
}

export const redisConnection = async () => {
  if (!REDIS_URI || !redisClient) {
    console.log("No REDIS_URI provided, skipping Redis connection");
    return;
  }
  try {
    await redisClient.connect();
    console.log("redis connected successfully");
  } catch (error) {
    console.log("redis connected Error:", error.message);
  }
};