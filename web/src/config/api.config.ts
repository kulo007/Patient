/**
 * Web Application Centralized API Configuration
 * 
 * Safely resolves the backend REST API base URL across local dev, staging, and production.
 */

export const ApiConfig = {
  API_BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/v1',
  DEFAULT_HOSPITAL_ID: process.env.NEXT_PUBLIC_DEFAULT_HOSPITAL_ID || 'hosp_apollo_01',
  TIMEOUT_MS: 15_000,
} as const;
