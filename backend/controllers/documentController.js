import Document from "../models/Document.js";
import DossierStage from "../models/DossierStage.js";
import fs from "fs";

const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find()
      .populate("dossierStage")
      .sort({ dateDepot: -1 });

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du chargement des documents.",
      error: error.message,
    });
  }
};

const getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id).populate(
      "dossierStage",
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET DOCUMENTS OF A DOSSIER
const getDocumentsByDossier = async (req, res) => {
  try {
    const documents = await Document.find({
      dossierStage: req.params.dossierId,
    }).sort({ dateDepot: -1 });

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPLOAD DOCUMENT
const uploadDocument = async (req, res) => {
  try {
    const { nom, type, dossierStage, etudiantId } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Veuillez sélectionner un fichier.",
      });
    }

    if (!nom || !type || !dossierStage || !etudiantId) {
      fs.unlinkSync(req.file.path);

      return res.status(400).json({
        success: false,
        message: "Tous les champs sont obligatoires.",
      });
    }

    const dossier = await DossierStage.findOne({
      _id: dossierStage,
      etudiant: etudiantId,
    });

    if (!dossier) {
      fs.unlinkSync(req.file.path);

      return res.status(404).json({
        success: false,
        message: "Dossier de stage introuvable.",
      });
    }

    const document = await Document.create({
      nom,
      type,
      cheminFichier: `/uploads/documents/${req.file.filename}`,
      dossierStage,
    });

    res.status(201).json({
      success: true,
      message: "Document déposé avec succès.",
      data: document,
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(400).json({
      success: false,
      message: "Erreur lors du dépôt du document.",
      error: error.message,
    });
  }
};

// UPDATE DOCUMENT STATUS
const updateDocument = async (req, res) => {
  try {
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      {
        statut: req.body.statut,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Statut du document modifié.",
      data: document,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE DOCUMENT
const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document introuvable.",
      });
    }

    const filePath = `.${document.cheminFichier}`;

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(200).json({
      success: true,
      message: "Document supprimé avec succès.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  getDocuments,
  getDocumentById,
  getDocumentsByDossier,
  uploadDocument,
  updateDocument,
  deleteDocument,
};
