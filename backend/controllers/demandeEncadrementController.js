import { Etudiant, Enseignant } from "../models/Utilisateur.js";
import DemandeEncadrement from "../models/DemandeEncadrement.js";

// GET ALL TEACHERS
export const getEnseignants = async (req, res) => {
  try {
    const enseignants = await Enseignant.find().select(
      "nom prenom email grade",
    );

    res.status(200).json(enseignants);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des enseignants.",
      error: error.message,
    });
  }
};

// SEND SUPERVISION REQUESTS
export const createDemandeEncadrement = async (req, res) => {
  try {
    const { etudiantId, enseignantsIds, message } = req.body;

    if (
      !etudiantId ||
      !Array.isArray(enseignantsIds) ||
      enseignantsIds.length === 0 ||
      !message?.trim()
    ) {
      return res.status(400).json({
        message: "Veuillez remplir tous les champs.",
      });
    }

    const etudiant = await Etudiant.findById(etudiantId);

    if (!etudiant) {
      return res.status(404).json({
        message: "Étudiant introuvable.",
      });
    }

    const uniqueEnseignantsIds = [...new Set(enseignantsIds)];

    const enseignants = await Enseignant.find({
      _id: { $in: uniqueEnseignantsIds },
    });

    if (enseignants.length !== uniqueEnseignantsIds.length) {
      return res.status(404).json({
        message: "Un ou plusieurs enseignants sont introuvables.",
      });
    }

    const demandes = uniqueEnseignantsIds.map((enseignantId) => ({
      etudiant: etudiantId,
      enseignant: enseignantId,
      message: message.trim(),
    }));

    const nouvellesDemandes = await DemandeEncadrement.insertMany(demandes);

    res.status(201).json({
      message: "Demandes d'encadrement envoyées avec succès.",
      demandes: nouvellesDemandes,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de l'envoi des demandes.",
      error: error.message,
    });
  }
};

// GET STUDENT'S SUPERVISION REQUESTS
export const getDemandesEtudiant = async (req, res) => {
  try {
    const { etudiantId } = req.params;

    const etudiant = await Etudiant.findById(etudiantId);

    if (!etudiant) {
      return res.status(404).json({
        message: "Étudiant introuvable.",
      });
    }

    const demandes = await DemandeEncadrement.find({
      etudiant: etudiantId,
    })
      .populate("enseignant", "nom prenom email grade")
      .sort({ createdAt: -1 });

    res.status(200).json(demandes);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des demandes.",
      error: error.message,
    });
  }
};

// GET REQUESTS RECEIVED BY A TEACHER
export const getDemandesEnseignant = async (req, res) => {
  try {
    const { enseignantId } = req.params;

    const enseignant = await Enseignant.findById(enseignantId);

    if (!enseignant) {
      return res.status(404).json({
        message: "Enseignant introuvable.",
      });
    }

    const demandes = await DemandeEncadrement.find({
      enseignant: enseignantId,
    })
      .populate(
        "etudiant",
        "nom prenom email telephone numeroInscription specialite niveau",
      )
      .sort({ createdAt: -1 });

    res.status(200).json(demandes);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des demandes.",
      error: error.message,
    });
  }
};

// ACCEPT OR REFUSE A SUPERVISION REQUEST
export const updateDemandeStatut = async (req, res) => {
  try {
    const { demandeId } = req.params;
    const { enseignantId, statut } = req.body;

    const statutsAutorises = ["Acceptée", "Refusée"];

    if (!enseignantId || !statutsAutorises.includes(statut)) {
      return res.status(400).json({
        message: "Données invalides.",
      });
    }

    const demande = await DemandeEncadrement.findOneAndUpdate(
      {
        _id: demandeId,
        enseignant: enseignantId,
        statut: "En attente",
      },
      { statut },
      { new: true, runValidators: true },
    ).populate("etudiant", "nom prenom email telephone numeroInscription");

    if (!demande) {
      return res.status(404).json({
        message: "Demande introuvable, déjà traitée ou non autorisée.",
      });
    }

    res.status(200).json({
      message: `Demande ${statut.toLowerCase()} avec succès.`,
      demande,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la modification du statut.",
      error: error.message,
    });
  }
};
