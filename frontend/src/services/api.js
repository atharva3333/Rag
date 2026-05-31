import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
});

export async function uploadPdf(file) {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await api.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function askQuestion(question) {
  const { data } = await api.post("/chat", { question });
  return data;
}

export async function fetchDocuments() {
  const { data } = await api.get("/documents");
  return data.documents;
}
