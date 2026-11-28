import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { doubleCsrf } from "csrf-csrf";
import dotenv from "dotenv";
import mongoose from "mongoose";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

// Routes
import authRoutes from "./routes/auth.js";
import dashboardRoutes from "./routes/dashboard.js";
import productsRoutes from "./routes/products.js";
import categoriesRoutes from "./routes/categories.js";
import inventoryRoutes from "./routes/inventory.js";
import posRoutes from "./routes/pos.js";
import salesRoutes from "./routes/sales.js";
import customersRoutes from "./routes/customers.js";
import subscribersRoutes from "./routes/subscribers.js";
import suppliersRoutes from "./routes/suppliers.js";
import purchaseOrdersRoutes from "./routes/purchaseOrders.js";
import returnsRoutes from "./routes/returns.js";
import reportsRoutes from "./routes/reports.js";
import staffRoutes from "./routes/staff.js";
import settingsRoutes from "./routes/settings.js";
import notificationsRoutes from "./routes/notifications.js";
import auditLogsRoutes from "./routes/auditLogs.js";
import cmsRoutes from "./routes/cms.js";
import inboxRoutes from "./routes/inbox.js";
import chatbotRoutes from "./routes/chatbot.js";
import paymentsRoutes from "./routes/payments.js";

// Security & Seed Service
import { initializeSecurityAndCredentials } from "./services/seedUsers.js";

dotenv.config();

const app = express();
app.set("trust proxy", 1); // Required behind Render / reverse proxies for rate limiting & cookies
const PORT = process.env.PORT || 5000;

// Security Middleware: Helmet with strict Content-Security-Policy
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://checkout.razorpay.com",
          "https://www.gstatic.com",
        ],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
        mediaSrc: ["'self'", "data:", "blob:", "https:"],
        connectSrc: ["'self'", "https:"],
        frameSrc: [
          "'self'",
          "https://api.razorpay.com",
          "https://checkout.razorpay.com",
        ],
      },
    },
  }),
);

// CORS with credentials support for httpOnly cookies
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:") ||
        origin.startsWith("https://medical-supermart") ||
        origin.endsWith(".onrender.com") ||
        (process.env.CLIENT_URL && origin === process.env.CLIENT_URL)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(cookieParser());

const { generateCsrfToken, doubleCsrfProtection } = doubleCsrf({
  getSecret: () =>
    process.env.CSRF_SECRET ||
    process.env.JWT_SECRET ||
    "mediseba-supermart-csrf-secret-2026",
  getSessionIdentifier: (req) => req.cookies?.token || req.ip || "anonymous",
  cookieName: "mediseba.x-csrf-token",
  cookieOptions: {
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    path: "/",
  },
  getCsrfTokenFromRequest: (req) =>
    req.headers["x-csrf-token"] as string | undefined,
});

app.get("/api/csrf-token", (req, res) => {
  const csrfToken = generateCsrfToken(req, res);
  res.json({ csrfToken });
});

// CSRF Protection Middleware for cookie-authenticated state-changing requests
const csrfProtection = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];
  if (safeMethods.includes(req.method.toUpperCase())) {
    return next();
  }
  const fetchSite = req.headers["sec-fetch-site"];
  if (fetchSite === "cross-site") {
    return res.status(403).json({
      message: "Forbidden: Cross-site request blocked by CSRF guard.",
    });
  }
  const origin = req.headers.origin;
  if (origin) {
    const allowed =
      origin.startsWith("http://localhost:") ||
      origin.startsWith("http://127.0.0.1:") ||
      origin.startsWith("https://medical-supermart") ||
      origin.endsWith(".onrender.com") ||
      (process.env.CLIENT_URL && origin === process.env.CLIENT_URL);
    if (!allowed) {
      return res.status(403).json({
        message: "Forbidden: Untrusted origin blocked by CSRF guard.",
      });
    }
  }
  return next();
};
app.use(csrfProtection);
app.use(doubleCsrfProtection);

app.use(express.json({ limit: "16mb" })); // Support up to 16MB for 15MB file attachments

// Rate Limiting: General API Limiter (300 requests / 15 minutes)
const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Too many requests from this IP address. Please try again after 15 minutes.",
  },
});

// Strict Rate Limiting: Authentication endpoints (25 login attempts / 15 minutes)
const authBruteForceLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Too many authentication attempts. Terminal locked for 15 minutes for security.",
  },
});

// Apply rate limiters
app.use("/api", globalApiLimiter);
app.use("/api/v1", globalApiLimiter);
app.use("/api/auth/login", authBruteForceLimiter);
app.use("/api/v1/auth/login", authBruteForceLimiter);
app.use("/api/auth/2fa", authBruteForceLimiter);
app.use("/api/v1/auth/2fa", authBruteForceLimiter);

// Seed credentials and dynamic RBAC immediately
await initializeSecurityAndCredentials();

// MongoDB Database Connection & Auto-Sync
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/mediseba";
mongoose
  .connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(async () => {
    console.log(" Connected to MongoDB database instance (mediseba)");
    await initializeSecurityAndCredentials();
  })
  .catch((err) => {
    console.log(
      "ℹ️ MongoDB local instance not detected (or connection timed out).",
      err.message,
    );
    console.log(
      " Running with high-performance persistent store (server/data/db.json)",
    );
  });

// Router mounts helper to support both /api and /api/v1 (per docs/API_CONTRACT.md)
const mountRoutes = (prefix: string) => {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/dashboard`, dashboardRoutes);
  app.use(`${prefix}/products`, productsRoutes);
  app.use(`${prefix}/categories`, categoriesRoutes);
  app.use(`${prefix}/inventory`, inventoryRoutes);
  app.use(`${prefix}/pos`, posRoutes);
  app.use(`${prefix}/sales`, salesRoutes);
  app.use(`${prefix}/customers`, customersRoutes);
  app.use(`${prefix}/subscribers`, subscribersRoutes);
  app.use(`${prefix}/suppliers`, suppliersRoutes);
  app.use(`${prefix}/purchase-orders`, purchaseOrdersRoutes);
  app.use(`${prefix}/returns`, returnsRoutes);
  app.use(`${prefix}/reports`, reportsRoutes);
  app.use(`${prefix}/staff`, staffRoutes);
  app.use(`${prefix}/settings`, settingsRoutes);
  app.use(`${prefix}/notifications`, notificationsRoutes);
  app.use(`${prefix}/audit-logs`, auditLogsRoutes);
  app.use(`${prefix}/cms`, cmsRoutes);
  app.use(`${prefix}/inbox`, inboxRoutes);
  app.use(`${prefix}/chatbot`, chatbotRoutes);
  app.use(`${prefix}/payments`, paymentsRoutes);
};

// Mount both base /api and versioned /api/v1
mountRoutes("/api");
mountRoutes("/api/v1");

// Healthcheck
const healthHandler = (_req: express.Request, res: express.Response) => {
  res.json({
    status: "healthy",
    system: "Apollo Mediseba Medical Supermart Management System",
    version: "1.0.0",
    apiVersion: "v1",
    database:
      mongoose.connection.readyState === 1
        ? "mongodb"
        : "persistent_store_json",
    security: {
      helmet: true,
      rateLimiting: true,
      bcryptHashing: true,
      twoFactorTotp: true,
    },
    timestamp: new Date().toISOString(),
    currency: "INR",
  });
};
app.get("/api/health", healthHandler);
app.get("/api/v1/health", healthHandler);

app.listen(PORT, () => {
  console.log(
    `🛡️ Medical Supermart Backend (Helmet & Rate Limiting Active) running on http://localhost:${PORT}`,
  );
});
