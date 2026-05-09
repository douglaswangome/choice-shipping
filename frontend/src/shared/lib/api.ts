import axios from "axios";
import qs from "qs";

export const api = axios.create({
	baseURL: import.meta.env.VITE_API_BACKEND_URL,
	withCredentials: true,
	paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "repeat" })
})

api.interceptors.response.use(
	(response) => response,
	async (error) => {
		const originalRequest = error.config;
		const currentPath = window.location.pathname;

		if (
			currentPath.startsWith('/auth/login') ||
			currentPath.startsWith('/auth/register') ||
			currentPath.startsWith('/auth/verify-reset-code') ||
			currentPath.startsWith('/auth/reset-password')
		) {
			return Promise.reject(error);
		}

		if (originalRequest.url === '/auth/refresh') {
			window.location.href = '/auth/login';
			return Promise.reject(error);
		}

		if (error.response?.status === 401 && !originalRequest._retry) {
			originalRequest._retry = true;

			try {
				await api.post('/auth/refresh');
				return api(originalRequest);
			} catch (refreshError) {
				window.location.href = '/auth/login';
				return Promise.reject(refreshError);
			}
		}

		return Promise.reject(error);
	}
);