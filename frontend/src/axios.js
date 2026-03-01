import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8000",
    timeout: 10000,
    withCredentials: false
});

export function attachToken(token){
    api.defaults.headers.common["Authorization"] = token ? `Bearer ${token}` : "";
}

export default api;