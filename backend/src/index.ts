import express from "express";
import cors from "cors";
import * as dotenv from "dotenv";
import sessionRoutes from "./routes/sessions";
import subscriptionRoutes from "./routes/subscriptions";
import webhookRoutes from "./routes/webhooks";
import merchantRoutes from "./routes/merchants";
import { errorMiddleware } from "./middleware/errors";
import { startEventListener } from "./services/events";
import { startKeeperMonitor } from "./services/keeper";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/sessions", sessionRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/merchants", merchantRoutes);

// Health check
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

// Error handling
app.use(errorMiddleware);

// Start server
app.listen(PORT, "0.0.0.0" as any, () => {
    console.log(`Backend server running on http://0.0.0.0:${PORT}`);
    
    // Start background services
    startEventListener();
    startKeeperMonitor();
});
