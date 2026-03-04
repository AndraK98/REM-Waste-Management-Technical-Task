import { Router, Request, Response } from "express";

const router = Router();

const VALID_PLASTERBOARD_OPTIONS = ["separate", "mixed", "bag_label"];

router.post("/", (req: Request, res: Response) => {
  const { heavyWaste, plasterboard, plasterboardOption } = req.body;

  if (typeof heavyWaste !== "boolean") {
    return res.status(400).json({ error: "heavyWaste must be a boolean" });
  }

  if (typeof plasterboard !== "boolean") {
    return res.status(400).json({ error: "plasterboard must be a boolean" });
  }

  if (plasterboard && !VALID_PLASTERBOARD_OPTIONS.includes(plasterboardOption)) {
    return res.status(400).json({
      error: "A valid plasterboardOption is required when plasterboard is true",
    });
  }

  return res.json({ ok: true });
});

export default router;
