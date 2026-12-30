import express from "express";

import {
    getDossiers,
    getDossierById,
    createDossier,
    updateDossier,
    deleteDossier,
} from "../controllers/dossierStageController.js";

const router = express.Router();

router.post("/cree-dossier", createDossier);
router.get("/", getDossiers);
router.get("/:id", getDossierById);
router.put("/modifier-dossier/:id", updateDossier);
router.delete("/supprimer-dossier/:id", deleteDossier);

export default router;