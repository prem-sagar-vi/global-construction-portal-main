import axios from "axios";

const apiBaseUrl = (
    import.meta.env.VITE_API_URL ?? "https://globalconstruction.onrender.com/api"

  // import.meta.env.VITE_API_URL ?? "http://localhost:8081/api"
).replace(/\/+$/, "");

export const apiClient = axios.create({
  // baseURL: import.meta.env.VITE_API_URL ?? "https://globalconstruction.onrender.com/api",
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getToken(): string | null {
  return localStorage.getItem("gc_token");
}

export function clearAuthSession(): void {
  const keys = [
    "gc_token",
    "gc_username",
    "gc_role",
    "token",
    "accessToken",
    "access_token",
    "jwtToken",
    "jwt",
  ];

  keys.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
}

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("gc_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

let redirectingToLogin = false;

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 403 &&
      typeof window !== "undefined"
    ) {
      clearAuthSession();

      if (window.location.pathname !== "/login" && !redirectingToLogin) {
        redirectingToLogin = true;
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  },
);
