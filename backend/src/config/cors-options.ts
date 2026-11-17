import { getAllowedOrigins } from "@ft/shared/secrets";

export const CORS_OPTIONS = {
  origin: getAllowedOrigins(),
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};
