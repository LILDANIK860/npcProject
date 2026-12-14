import { http } from "./http";

export const projectsApi = {
  list(params = {}) {
    return http.get("/projects", params);
  },
  options() {
    return http.get("/projects/options");
  },
  get(id) {
    return http.get(`/projects/${id}`);
  },
  create(data) {
    return http.post("/projects", data);
  },
  update(id, data) {
    return http.put(`/projects/${id}`, data);
  },
  remove(id) {
    return http.remove(`/projects/${id}`);
  }
};
