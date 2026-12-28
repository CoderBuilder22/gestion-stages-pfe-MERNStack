import express from "express";

import {
  getFilieres,
  getFiliereById,
  createFiliere,
  updateFiliere,
  deleteFiliere,
} from "../controllers/filiereController.js";

const router = express.Router();

router.post("/cree-filiere", createFiliere);
router.get("/", getFilieres);
router.get("/:id", getFiliereById);
router.put("/modifier-filiere/:id", updateFiliere);
router.delete("/supprimer-filiere/:id", deleteFiliere);

export default router;
