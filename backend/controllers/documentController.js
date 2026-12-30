import Document from "../models/Document.js";
import DossierStage from "../models/DossierStage.js";
import fs from "fs";
import mongoose from "mongoose";
import DemandeEncadrement from "../models/DemandeEncadrement.js";
import { Enseignant } from "../models/Utilisateur.js";
import Candidature from "../models/Candidature.js";
import OffreStage from "../models/OffreStage.js";
import { Tuteur } from "../models/Utilisateur.js";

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

// GET DOCUMENTS OF STUDENTS SUPERVISED BY AN ENSEIGNANT
const getDocumentsEnseignant = async (req, res) => {
  try {
    const { enseignantId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(enseignantId)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant enseignant invalide.",
      });
    }

    const enseignant = await Enseignant.findById(enseignantId);

    if (!enseignant) {
      return res.status(404).json({
        success: false,
        message: "Enseignant introuvable.",
      });
    }

    // 1. Get accepted supervision requests
    const demandes = await DemandeEncadrement.find({
      enseignant: enseignantId,
      statut: "Acceptée",
    }).select("etudiant");

    const etudiantsIds = demandes.map((demande) => demande.etudiant);

    if (etudiantsIds.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    // 2. Get students' internship folders
    const dossiers = await DossierStage.find({
      etudiant: { $in: etudiantsIds },
    }).populate("etudiant", "nom prenom email numeroInscription");

    const dossiersIds = dossiers.map((dossier) => dossier._id);

    if (dossiersIds.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    // 3. Get documents belonging to these folders
    const documents = await Document.find({
      dossierStage: { $in: dossiersIds },
    })
      .populate({
        path: "dossierStage",
        populate: {
          path: "etudiant",
          select: "nom prenom email numeroInscription",
        },
      })
      .sort({ dateDepot: -1 });

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des documents.",
      error: error.message,
    });
  }
};

// UPDATE DOCUMENT STATUS BY AN AUTHORIZED ENSEIGNANT
const updateDocumentStatutEnseignant = async (req, res) => {
  try {
    const { enseignantId, id } = req.params;
    const { statut } = req.body;

    const statutsAutorises = ["En attente", "Valide", "Refuse"];

    if (
      !mongoose.Types.ObjectId.isValid(enseignantId) ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiant invalide.",
      });
    }

    if (!statutsAutorises.includes(statut)) {
      return res.status(400).json({
        success: false,
        message: "Statut invalide.",
      });
    }

    const enseignant = await Enseignant.findById(enseignantId);

    if (!enseignant) {
      return res.status(404).json({
        success: false,
        message: "Enseignant introuvable.",
      });
    }

    // 1. Get accepted supervision requests
    const demandes = await DemandeEncadrement.find({
      enseignant: enseignantId,
      statut: "Acceptée",
    }).select("etudiant");

    const etudiantsIds = demandes.map((demande) => demande.etudiant);

    // 2. Get their internship folders
    const dossiers = await DossierStage.find({
      etudiant: { $in: etudiantsIds },
    }).select("_id");

    const dossiersIds = dossiers.map((dossier) => dossier._id);

    // 3. Update only a document belonging to these folders
    const document = await Document.findOneAndUpdate(
      {
        _id: id,
        dossierStage: { $in: dossiersIds },
      },
      { statut },
      {
        new: true,
        runValidators: true,
      },
    ).populate({
      path: "dossierStage",
      populate: {
        path: "etudiant",
        select: "nom prenom email numeroInscription",
      },
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document introuvable ou accès non autorisé.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Statut du document modifié avec succès.",
      data: document,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la modification du statut.",
      error: error.message,
    });
  }
};

const getDocumentsTuteur = async (req, res) => {
  try {
    const { tuteurId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tuteurId)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant tuteur invalide.",
      });
    }

    // 1. Get all internship offers belonging to this tutor
    const offres = await OffreStage.find({
      tuteur: tuteurId,
    }).select("_id titre");

    if (offres.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    const offresIds = offres.map((offre) => offre._id);

    // 2. Get accepted applications for these offers
    const candidatures = await Candidature.find({
      offreStage: { $in: offresIds },
      statut: "Acceptee",
    })
      .populate({
        path: "etudiant",
        select: "nom prenom email numeroInscription",
      })
      .populate({
        path: "offreStage",
        select: "titre",
      });

    if (candidatures.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    // 3. Get student IDs and application IDs
    const etudiantsIds = candidatures
      .filter((c) => c.etudiant)
      .map((c) => c.etudiant._id);

    const candidaturesIds = candidatures.map((c) => c._id);

    // 4. Find internship dossiers belonging to these students
    const dossiers = await DossierStage.find({
      etudiant: { $in: etudiantsIds },
      candidature: { $in: candidaturesIds },
    })
      .populate({
        path: "etudiant",
        select: "nom prenom email numeroInscription",
      })
      .populate({
        path: "candidature",
        populate: {
          path: "offreStage",
          select: "titre",
        },
      });

    if (dossiers.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    // 5. Get documents belonging to these dossiers
    const dossiersIds = dossiers.map((dossier) => dossier._id);

    const documents = await Document.find({
      dossierStage: { $in: dossiersIds },
    })
      .populate({
        path: "dossierStage",
        populate: [
          {
            path: "etudiant",
            select: "nom prenom email numeroInscription",
          },
          {
            path: "candidature",
            populate: {
              path: "offreStage",
              select: "titre",
            },
          },
        ],
      })
      .sort({ dateDepot: -1 });

    return res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des documents.",
      error: error.message,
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
  getDocumentsEnseignant,
  updateDocumentStatutEnseignant,
  getDocumentsTuteur,
};
