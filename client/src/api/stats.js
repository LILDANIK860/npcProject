import { http } from "./http";

export const statsApi = {
  summary: () => http.get("/stats")
};
