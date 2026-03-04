import { Router, Request, Response } from "express";
import { getSkips } from "../fixtures/skips";
import { isValidUKPostcode } from "../middleware/validation";

const router = Router();

router.get("/", (req: Request, res: Response) => {
  const { postcode, heavyWaste } = req.query;

  if (!postcode || typeof postcode !== "string") {
    return res.status(400).json({ error: "postcode query parameter is required" });
  }

  if (!isValidUKPostcode(postcode)) {
    return res.status(400).json({ error: "Invalid UK postcode format" });
  }

  const isHeavy = heavyWaste === "true";
  const skips = getSkips(isHeavy);

  return res.json({ skips });
});

export default router;
