import { Router, Request, Response } from "express";
import { Address, SW1A_1AA_ADDRESSES, M1_1AE_ADDRESSES, BS1_4DJ_ADDRESSES } from "../fixtures/addresses";
import { isValidUKPostcode, normalizePostcode } from "../middleware/validation";
import { shouldFail, getLatency } from "../middleware/errorSimulation";

const router = Router();

router.post("/lookup", async (req: Request, res: Response) => {
  const { postcode } = req.body;

  if (!postcode || typeof postcode !== "string") {
    return res.status(400).json({ error: "Postcode is required" });
  }

  if (!isValidUKPostcode(postcode)) {
    return res.status(400).json({ error: "Invalid UK postcode format" });
  }

  const normalized = normalizePostcode(postcode);

  if (shouldFail(postcode)) {
    return res.status(500).json({ error: "Service temporarily unavailable. Please try again." });
  }

  const latency = getLatency(postcode);
  if (latency > 0) {
    await new Promise((resolve) => setTimeout(resolve, latency));
  }

  let addresses: Address[];
  switch (normalized) {
    case "SW1A1AA":
      addresses = SW1A_1AA_ADDRESSES;
      break;
    case "EC1A1BB":
      addresses = [];
      break;
    case "M11AE":
      addresses = M1_1AE_ADDRESSES;
      break;
    case "BS14DJ":
      addresses = BS1_4DJ_ADDRESSES;
      break;
    default:
      addresses = [];
      break;
  }

  return res.json({
    postcode: postcode.trim(),
    addresses,
  });
});

export default router;
