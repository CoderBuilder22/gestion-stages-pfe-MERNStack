import express from "express";
import { createUser } from "../controllers/utilisateurController.js";

const router = express.Router();

router.post("/cree-utilisateur", createUser);

export default router;