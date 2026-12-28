import axios, { type InternalAxiosRequestConfig } from "axios";
import { LOGIN_API, REFRESH_API } from "../url/url";
import toast from "react-hot-toast";

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  timeout: 10000,
  withCredentials: true,
});

// Separate instance for refreshing the token
const refreshClient = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  timeout: 10000,
  withCredentials: true,
});

type RetryRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    const url = config.url ?? "";

    if (
      token &&
      !url.includes(LOGIN_API) &&
      !url.includes("register") &&
      !url.includes("refresh")
    ) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor

let isRefreshing = false;

type FailedQueueItem = {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
};

let failedQueue: FailedQueueItem[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });

  failedQueue = [];
};

api.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error) => {
    const originalRequest = error.config as RetryRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !(originalRequest.url ?? "").includes(LOGIN_API) &&
      !(originalRequest.url ?? "").includes("register") &&
      !(originalRequest.url ?? "").includes("refresh")
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.set("Authorization", `Bearer ${token}`);

          return api(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        const response = await refreshClient.post(REFRESH_API);
        const newToken = response.data.accessToken;
        localStorage.setItem("token", newToken);
        processQueue(null, newToken);
        originalRequest.headers.set("Authorization", `Bearer ${newToken}`);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);

        localStorage.removeItem("token");
        window.dispatchEvent(new Event("drift:auth-failure"));
        if (window.location.pathname !== "/") {
          window.location.assign("/");
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.code === "ECONNABORTED") {
      toast.error("Requested Time out");
    } else if (!error.response) {
      toast.error("Unable to connect to server");
    } else if (error.response.status >= 400 && error.response.status < 500) {
      switch (error.response.status) {
        case 401:
          toast.error("Unauthorized");
          break;
        case 403:
          toast.error("Forbidden Access");
          break;
        case 404:
          toast.error("Not Found");
          break;
        case 405:
          toast.error("Method Not allowed");
          break;
        case 409:
          toast.error("Resource Conflict");
          break;
        case 422:
          toast.error("Unprocessable content");
          break;
        case 429:
          toast.error("Too many Requests");
          break;
        default:
          toast.error("Something went wrong with your request");
      }
    } else if (error.response.status >= 500) {
      toast.error("Something went wrong on the server ");
    }

    return Promise.reject(error);
  },
);

export default api;
