import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { isValidUKPostcode } from "../middleware/validation";

const router = Router();

const IDEMPOTENCY_TTL_MS = 5_000;
const processedBookings = new Map<string, number>();

router.post("/confirm", (req: Request, res: Response) => {
  const { postcode, addressId, heavyWaste, plasterboard, skipSize, price } = req.body;

  if (!postcode || !isValidUKPostcode(postcode)) {
    return res.status(400).json({ error: "Valid postcode is required" });
  }
  if (!addressId) {
    return res.status(400).json({ error: "addressId is required" });
  }
  if (typeof heavyWaste !== "boolean") {
    return res.status(400).json({ error: "heavyWaste must be a boolean" });
  }
  if (typeof plasterboard !== "boolean") {
    return res.status(400).json({ error: "plasterboard must be a boolean" });
  }
  if (!skipSize) {
    return res.status(400).json({ error: "skipSize is required" });
  }
  if (typeof price !== "number" || price <= 0) {
    return res.status(400).json({ error: "Valid price is required" });
  }

  const now = Date.now();
  for (const [key, timestamp] of processedBookings.entries()) {
    if (now - timestamp > IDEMPOTENCY_TTL_MS) {
      processedBookings.delete(key);
    }
  }

  const idempotencyKey = `${postcode}-${addressId}-${skipSize}-${price}`;
  if (processedBookings.has(idempotencyKey)) {
    return res.status(409).json({ error: "Duplicate booking detected. This booking has already been submitted." });
  }

  processedBookings.set(idempotencyKey, now);

  const bookingId = `BK-${uuidv4().slice(0, 5).toUpperCase()}`;

  return res.json({
    status: "success",
    bookingId,
  });
});

export default router;
