export const CORS_OPTIONS = {
  origin: [process.env.APP_URL!],
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};
