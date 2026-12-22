import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.send("respond with a resource");
});

router.get("/cool", (req, res) => {
  res.send("You're so cool");
});

export default router;
