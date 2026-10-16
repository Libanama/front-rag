import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Authentification ---
export function login(email: string, motDePasse: string) {
  return api.post("/auth/login", { email, motDePasse });
}

export function register(email: string, motDePasse: string) {
  return api.post("/auth/register", { email, motDePasse });
}

// --- Documents ---
export function getDocuments() {
  return api.get("/documents");
}

export function uploadDocument(fichier: File) {
  const formData = new FormData();
  formData.append("fichier", fichier);
  return api.post("/documents", formData);
}

// --- Chat ---
export function poserQuestion(question: string) {
  return api.post("/chat", { question });
}

export default api;