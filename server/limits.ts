import { defineMiddleware, rateLimit } from "hamur/server";

export const limitHandlers = defineMiddleware({ server: rateLimit({ limit: 240, window: 60 }) });
