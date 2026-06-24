import axios from "axios";

const API_URL = "http://localhost:4000";

const http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const httpGet = (url, config = {}) => {
  return http.get(url, config);
};

export const httpPost = (url, data = {}, config = {}) => {
  return http.post(url, data, config);
};

export const httpPut = (url, data = {}, config = {}) => {
  return http.put(url, data, config);
};

export const httpPatch = (url, data = {}, config = {}) => {
  return http.patch(url, data, config);
};

export const httpDelete = (url, config = {}) => {
  return http.delete(url, config);
};

export default http;
