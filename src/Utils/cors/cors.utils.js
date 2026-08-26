import { WHITF_LIST } from "../../../config/config.service.js";
import { BadRequestException } from "../response/error.response.js";

export function corsOptions() {
  const whiteList = WHITF_LIST.split(",");
  const corsOptions = {
    origin: function (origin, callback) {
      if (whiteList.includes(origin)) {
        callback(null, true);
      } else if (!origin) {
        callback(null, true);
      } else {
        callback(BadRequestException("Not allowed bby cors"));
      }
    },
    methods:["GET","POST"]
  };
  return corsOptions;
}
