export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  // Defaults to true until the FastAPI backend is connected.
  USE_MOCK_API: import.meta.env.VITE_USE_MOCK_API !== 'false',
}
