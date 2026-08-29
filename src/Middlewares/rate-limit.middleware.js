import {
  BadRequestException,
  TooManyRequestsException,
} from "../Utils/response/error.response.js";

const ipRequest = {};

const blockedIps = new Set();

const unBlockersTimers = new Map();

const RATE_LIMIT = 3;
const WINDOW_MS = 2 * 60 * 1000;

export const customRateLimiter = () => {
  return (req, res, next) => {
    const ip = req.ip;
    // console.log(ip);

    const currentTime = Date.now();

    if (blockedIps.has(ip))
      throw TooManyRequestsException(
        "Too many requests, please try again later.",
      );

    if (!ipRequest[ip]) {
      ipRequest[ip] = {
        count: 1,
        startTime: currentTime,
      };
      return next();
    }

    const diff = currentTime - ipRequest[ip].startTime;
    if (diff < WINDOW_MS) {
      ipRequest[ip].count++;
      if (ipRequest[ip].count > RATE_LIMIT) {
        blockedIps.add(ip);
        if (!unBlockersTimers.has(ip)) {
          const timer = setTimeout(() => {
            blockedIps.delete(ip);
            unBlockersTimers.delete(ip);
          }, WINDOW_MS);
          unBlockersTimers.set(ip, timer);
        }
        throw TooManyRequestsException(
          "Too many requests, please try again later.",
        );
      }
    } else {
      ipRequest[ip] = {
        count: 1,
        startTime: currentTime,
      };
    }
    next();
  };
};
