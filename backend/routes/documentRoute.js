import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

import {
  getDocuments,
  getDocumentById,
  getDocumentsByDossier,
  uploadDocument,
  updateDocument,
  deleteDocument,
  getDocumentsEnseignant,
  updateDocumentStatutEnseignant,
  getDocumentsTuteur,
} from "../controllers/documentController.js";

const router = express.Router();

const uploadDirectory = "uploads/documents";

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, uniqueName + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];

  const extension = path.extname(file.originalname).toLowerCase();

  if (allowedExtensions.includes(extension)) {
    cb(null, true);
  } else {
    cb(new Error("Format de fichier non autorisé."));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

router.get("/", getDocuments);

router.get("/dossier/:dossierId", getDocumentsByDossier);

router.post("/deposer", upload.single("fichier"), uploadDocument);

router.put("/modifier-document/:id", updateDocument);

router.delete("/supprimer-document/:id", deleteDocument);

router.get("/:id", getDocumentById);

router.get("/enseignant/:enseignantId", getDocumentsEnseignant);

router.put(
  "/enseignant/:enseignantId/:id/statut",
  updateDocumentStatutEnseignant,
);

router.get("/tuteur/:tuteurId", getDocumentsTuteur);

export default router;
