import { http } from "./http";

export const tasksApi = {
  list(params = {}) {
    return http.get("/tasks", params);
  },
  get(id) {
    return http.get(`/tasks/${id}`);
  },
  create(data) {
    return http.post("/tasks", data);
  },
  update(id, data) {
    return http.put(`/tasks/${id}`, data);
  },
  remove(id) {
    return http.remove(`/tasks/${id}`);
  }
};
