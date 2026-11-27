import axios from "axios";

export const api = axios.create({ baseURL: "/api", withCredentials: true });

let _token: string | null = null;
export const setToken = (t: string | null) => { _token = t; };
export const getToken = () => _token;

api.interceptors.request.use((c) => {
  if (_token) c.headers.Authorization = `Bearer ${_token}`;
  return c;
});

let refreshing = false;
let q: Array<{ res: (t: string) => void; rej: (e: unknown) => void }> = [];

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig._retry) {
      if (refreshing) return new Promise((res, rej) => q.push({ res, rej })).then((t) => { orig.headers.Authorization = `Bearer ${t}`; return api(orig); });
      orig._retry = true; refreshing = true;
      try {
        const { data } = await axios.post("/api/auth/refresh", {}, { withCredentials: true });
        setToken(data.data.accessToken);
        q.forEach((p) => p.res(data.data.accessToken)); q = [];
        orig.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(orig);
      } catch (e) {
        q.forEach((p) => p.rej(e)); q = []; setToken(null);
        window.location.href = "/login";
        return Promise.reject(e);
      } finally { refreshing = false; }
    }
    return Promise.reject(err);
  }
);
