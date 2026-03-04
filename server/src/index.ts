import express from "express";
import cors from "cors";
import postcodeRouter from "./routes/postcode";
import wasteTypesRouter from "./routes/wasteTypes";
import skipsRouter from "./routes/skips";
import bookingRouter from "./routes/booking";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api/postcode", postcodeRouter);
app.use("/api/waste-types", wasteTypesRouter);
app.use("/api/skips", skipsRouter);
app.use("/api/booking", bookingRouter);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
