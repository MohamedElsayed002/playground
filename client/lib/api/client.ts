import createClient from "openapi-fetch";
import type { paths } from "./schema";

const DEFAULT_API_BASE_URL = "https://playground-ecommerce-fastapi.vercel.app";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_FASTAPI_API_URL ?? DEFAULT_API_BASE_URL;

export const api = createClient<paths>({
  baseUrl: API_BASE_URL,
});
