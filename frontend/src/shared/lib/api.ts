import axios from "axios";
import qs from "qs";

export const api = axios.create({
	baseURL: import.meta.env.VITE_API_BACKEND_URL,
	withCredentials: true,
	paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "repeat" })
})

api.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response?.status === 401) {
			window.location.href = '/auth/login';
		}
		return Promise.reject(error);
	}
);