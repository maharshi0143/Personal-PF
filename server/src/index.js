import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import publicRoutes from "./routes/public.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import { errorHandler } from "./middleware/util.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

function getClientOrigins() {
  const value = process.env.CLIENT_URL || "";
  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const clientOrigins = getClientOrigins();

function corsOrigin(origin, callback) {
  if (!origin) {
    callback(null, true);
    return;
  }

  if (clientOrigins.length === 0) {
    const allowInDev = process.env.NODE_ENV !== "production";
    callback(null, allowInDev);
    return;
  }

  const allowed = clientOrigins.includes(origin);
  callback(null, allowed);
}

app.use(helmet());
app.use(cors({ origin: corsOrigin, credentials: false }));
app.use(express.json({ limit: "1mb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Try again later." },
});

app.use("/api", apiLimiter);
app.use("/api/admin/login", loginLimiter);

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api", publicRoutes);
app.use("/api/admin", authRoutes);
app.use("/api/admin", adminRoutes);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
