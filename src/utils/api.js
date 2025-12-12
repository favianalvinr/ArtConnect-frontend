import axios from "axios";

const api = axios.create({
  baseURL: "https://artconnect-backend1-bg4wyeifz-favianalvinrs-projects.vercel.app/",
});

// Attach token when present. For FormData uploads, do NOT set Content-Type here
// so the browser/axios can set the correct multipart boundary.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers = config.headers || {};
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    // If data is FormData, remove any preset Content-Type so multipart boundary is set
    if (config.data instanceof FormData) {
      if (config.headers && config.headers["Content-Type"]) {
        delete config.headers["Content-Type"];
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
