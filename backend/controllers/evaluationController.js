import mongoose from "mongoose";

import Evaluation from "../models/Evaluation.js";
import Soutenance from "../models/Soutenance.js";
import { Utilisateur, Etudiant } from "../models/Utilisateur.js";

// GET SOUTENANCES ASSIGNED TO AN EVALUATOR

const getEvaluationsByEvaluateur = async (req, res) => {
  try {
    const { evaluateurId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(evaluateurId)) {
      return res.status(400).json({
        message: "Identifiant évaluateur invalide.",
      });
    }

    const evaluateur = await Utilisateur.findById(evaluateurId);

    if (!evaluateur || !["Enseignant", "Tuteur"].includes(evaluateur.type)) {
      return res.status(403).json({
        message: "Utilisateur non autorisé à évaluer.",
      });
    }

    const soutenances = await Soutenance.find({
      participants: evaluateurId,
    })
      .populate({
        path: "dossierStage",
        populate: [
          {
            path: "etudiant",
            select: "nom prenom email numeroInscription note",
          },
          {
            path: "candidature",
            populate: [{ path: "offreStage" }, { path: "sujetPFE" }],
          },
        ],
      })
      .sort({ date: -1 });

    const soutenanceIds = soutenances.map((s) => s._id);

    const evaluations = await Evaluation.find({
      soutenance: { $in: soutenanceIds },
    }).populate("evaluateur", "nom prenom type");

    const result = soutenances.map((soutenance) => {
      const evaluationPersonnelle = evaluations.find(
        (evaluation) =>
          evaluation.soutenance.toString() === soutenance._id.toString() &&
          evaluation.evaluateur?._id.toString() === evaluateurId,
      );

      const nombreEvaluations = evaluations.filter(
        (evaluation) =>
          evaluation.soutenance.toString() === soutenance._id.toString(),
      ).length;

      return {
        ...soutenance.toObject(),
        evaluationPersonnelle: evaluationPersonnelle || null,
        nombreEvaluations,
      };
    });

    return res.status(200).json({
      soutenances: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la récupération des évaluations.",
      error: error.message,
    });
  }
};

// RECALCULATE FINAL STUDENT NOTE

const updateStudentFinalNote = async (etudiantId) => {
  const dossiers = await mongoose
    .model("DossierStage")
    .find({ etudiant: etudiantId })
    .select("_id");

  const dossierIds = dossiers.map((dossier) => dossier._id);

  const soutenances = await Soutenance.find({
    dossierStage: { $in: dossierIds },
  }).select("_id");

  const soutenanceIds = soutenances.map((s) => s._id);

  const evaluations = await Evaluation.find({
    soutenance: { $in: soutenanceIds },
  });

  if (evaluations.length === 0) {
    await Etudiant.findByIdAndUpdate(etudiantId, {
      note: null,
    });

    return null;
  }

  const total = evaluations.reduce(
    (sum, evaluation) => sum + evaluation.note,
    0,
  );

  const moyenne = Number((total / evaluations.length).toFixed(2));

  await Etudiant.findByIdAndUpdate(etudiantId, {
    note: moyenne,
  });

  return moyenne;
};

// CREATE OR UPDATE EVALUATION

const saveEvaluation = async (req, res) => {
  try {
    const { soutenanceId, evaluateurId, note, appreciation } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(soutenanceId) ||
      !mongoose.Types.ObjectId.isValid(evaluateurId)
    ) {
      return res.status(400).json({
        message: "Identifiants invalides.",
      });
    }

    if (
      note === undefined ||
      note === null ||
      note === "" ||
      !Number.isFinite(Number(note)) ||
      Number(note) < 0 ||
      Number(note) > 20
    ) {
      return res.status(400).json({
        message: "La note doit être comprise entre 0 et 20.",
      });
    }

    const evaluateur = await Utilisateur.findById(evaluateurId);

    if (!evaluateur || !["Enseignant", "Tuteur"].includes(evaluateur.type)) {
      return res.status(403).json({
        message: "Vous n'êtes pas autorisé à évaluer.",
      });
    }

    const soutenance = await Soutenance.findById(soutenanceId);

    if (!soutenance) {
      return res.status(404).json({
        message: "Soutenance introuvable.",
      });
    }

    const isParticipant = soutenance.participants.some(
      (participant) => participant.toString() === evaluateurId,
    );

    if (!isParticipant) {
      return res.status(403).json({
        message: "Vous ne participez pas à cette soutenance.",
      });
    }

    const dossier = await mongoose
      .model("DossierStage")
      .findById(soutenance.dossierStage);

    if (!dossier) {
      return res.status(404).json({
        message: "Dossier de stage introuvable.",
      });
    }

    const evaluation = await Evaluation.findOneAndUpdate(
      {
        soutenance: soutenanceId,
        evaluateur: evaluateurId,
      },
      {
        $set: {
          note: Number(note),
          appreciation: appreciation || "",
          dateEvaluation: new Date(),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    const noteFinale = await updateStudentFinalNote(dossier.etudiant);

    return res.status(200).json({
      message: "Évaluation enregistrée avec succès.",
      evaluation,
      noteFinale,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Une évaluation existe déjà pour cette soutenance.",
      });
    }

    return res.status(500).json({
      message: "Erreur lors de l'enregistrement de l'évaluation.",
      error: error.message,
    });
  }
};


const getNoteFinaleEtudiant = async (req, res) => {
  try {
    const { etudiantId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(etudiantId)) {
      return res.status(400).json({
        message: "ID étudiant invalide.",
      });
    }

    const etudiant =
      await Etudiant.findById(etudiantId).select("nom prenom note");

    if (!etudiant) {
      return res.status(404).json({
        message: "Étudiant introuvable.",
      });
    }

    return res.status(200).json({
      note: etudiant.note,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la récupération de la note finale.",
      error: error.message,
    });
  }
};

export { getEvaluationsByEvaluateur, saveEvaluation , getNoteFinaleEtudiant };
