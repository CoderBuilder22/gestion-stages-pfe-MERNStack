
import express from "express";

import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAdminDashboard
} from "../controllers/utilisateurController.js";

const router = express.Router();

// ADMIN DASHBOARD
router.get("/dashboard/admin", getAdminDashboard);

// USERS CRUD
router.post("/cree-utilisateur", createUser);
router.get("/liste-utilisateurs", getUsers);
router.get("/utilisateur/:id", getUserById);
router.put("/modifier-utilisateur/:id", updateUser);
router.delete("/supprimer-utilisateur/:id", deleteUser);

export default router;
