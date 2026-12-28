
import bcrypt from "bcryptjs";

import Role from "../models/Role.js";

import {
  Utilisateur,
  Etudiant,
  Enseignant,
  Tuteur,
  Administrateur
} from "../models/Utilisateur.js";

import Entreprise from "../models/Entreprise.js";
import OffreStage from "../models/OffreStage.js";
import SujetPFE from "../models/SujetPFE.js";
import Candidature from "../models/Candidature.js";
import Soutenance from "../models/Soutenance.js";

// USER MODELS
const userModels = {
  Etudiant,
  Enseignant,
  Tuteur,
  Administrateur
};

// REMOVE PASSWORD FROM RESPONSE
const formatUser = (user) => {
  const data = user.toObject();
  delete data.motDePasse;
  return data;
};

// CREATE USER
const createUser = async (req, res) => {
  try {
    const {
      nom,
      prenom,
      email,
      motDePasse,
      telephone,
      role: roleName,
      entreprise,
      numeroInscription,
      specialite,
      niveau,
      filiere,
      grade,
      poste
    } = req.body;

    if (!nom || !prenom || !email || !motDePasse || !roleName) {
      return res.status(400).json({
        message: "Veuillez remplir tous les champs obligatoires."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await Utilisateur.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Cet email existe déjà."
      });
    }

    const role = await Role.findOne({ nom: roleName });

    if (!role) {
      return res.status(400).json({
        message: "Rôle introuvable."
      });
    }

    const UserModel = userModels[roleName] || Utilisateur;

    const hashedPassword = await bcrypt.hash(motDePasse, 10);

    const userData = {
      nom: nom.trim(),
      prenom: prenom.trim(),
      email: normalizedEmail,
      motDePasse: hashedPassword,
      telephone,
      role: role._id,
      entreprise
    };

    if (roleName === "Etudiant") {
      Object.assign(userData, {
        numeroInscription,
        specialite,
        niveau,
        filiere
      });
    }

    if (roleName === "Enseignant") {
      userData.grade = grade;
    }

    if (roleName === "Tuteur") {
      userData.poste = poste;
    }

    const user = await UserModel.create(userData);

    return res.status(201).json({
      success: true,
      message: "Utilisateur créé avec succès.",
      user: {
        id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: roleName
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la création de l'utilisateur.",
      error: error.message
    });
  }
};

// GET ALL USERS / FILTER BY ROLE
const getUsers = async (req, res) => {
  try {
    const { role } = req.query;

    let filter = {};

    if (role) {
      const roleDocument = await Role.findOne({ nom: role });

      if (!roleDocument) {
        return res.status(404).json({
          message: "Rôle introuvable."
        });
      }

      filter.role = roleDocument._id;
    }

    let query = Utilisateur.find(filter)
      .populate("role", "nom")
      .populate("entreprise")
      .sort({ createdAt: -1 });

    const users = await query;

    // Populate filiere only for students
    const formattedUsers = await Promise.all(
      users.map(async (user) => {
        if (user.type === "Etudiant") {
          await user.populate("filiere");
        }

        return formatUser(user);
      })
    );

    return res.status(200).json({
      success: true,
      total: formattedUsers.length,
      users: formattedUsers
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors du chargement des utilisateurs.",
      error: error.message
    });
  }
};

// GET USER BY ID
const getUserById = async (req, res) => {
  try {
    const user = await Utilisateur.findById(req.params.id)
      .populate("role", "nom")
      .populate("entreprise");

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable."
      });
    }

    if (user.type === "Etudiant") {
      await user.populate("filiere");
    }

    return res.status(200).json({
      success: true,
      user: formatUser(user)
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de l'utilisateur.",
      error: error.message
    });
  }
};

// UPDATE USER
const updateUser = async (req, res) => {
  try {
    const user = await Utilisateur.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable."
      });
    }

    const {
      nom,
      prenom,
      email,
      motDePasse,
      telephone,
      entreprise,
      numeroInscription,
      specialite,
      niveau,
      filiere,
      grade,
      poste
    } = req.body;

    if (email) {
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await Utilisateur.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id }
      });

      if (existingUser) {
        return res.status(400).json({
          message: "Cet email est déjà utilisé."
        });
      }

      user.email = normalizedEmail;
    }

    if (nom !== undefined) user.nom = nom.trim();
    if (prenom !== undefined) user.prenom = prenom.trim();
    if (telephone !== undefined) user.telephone = telephone;
    if (entreprise !== undefined) user.entreprise = entreprise;

    if (motDePasse) {
      user.motDePasse = await bcrypt.hash(motDePasse, 10);
    }

    // Student fields
    if (user.type === "Etudiant") {
      if (numeroInscription !== undefined)
        user.numeroInscription = numeroInscription;

      if (specialite !== undefined) user.specialite = specialite;
      if (niveau !== undefined) user.niveau = niveau;
      if (filiere !== undefined) user.filiere = filiere;
    }

    // Teacher fields
    if (user.type === "Enseignant") {
      if (grade !== undefined) user.grade = grade;
    }

    // Tutor fields
    if (user.type === "Tuteur") {
      if (poste !== undefined) user.poste = poste;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Utilisateur modifié avec succès.",
      user: formatUser(user)
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la modification de l'utilisateur.",
      error: error.message
    });
  }
};

// DELETE USER
const deleteUser = async (req, res) => {
  try {
    const user = await Utilisateur.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable."
      });
    }

    await user.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Utilisateur supprimé avec succès."
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de l'utilisateur.",
      error: error.message
    });
  }
};

// ADMIN DASHBOARD STATISTICS
const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalEtudiants,
      totalEnseignants,
      totalTuteurs,
      totalEntreprises,
      totalOffres,
      totalSujets,
      totalCandidatures,
      candidaturesAcceptees,
      candidaturesEnAttente,
      candidaturesRefusees,
      soutenancesPlanifiees
    ] = await Promise.all([
      Etudiant.countDocuments(),
      Enseignant.countDocuments(),
      Tuteur.countDocuments(),
      Entreprise.countDocuments(),
      OffreStage.countDocuments(),
      SujetPFE.countDocuments(),
      Candidature.countDocuments(),
      Candidature.countDocuments({ statut: "Acceptee" }),
      Candidature.countDocuments({ statut: "En attente" }),
      Candidature.countDocuments({ statut: "Refusee" }),
      Soutenance.countDocuments({
        statut: "Planifiee",
        date: { $gte: new Date() }
      })
    ]);

    return res.status(200).json({
      success: true,
      statistics: {
        totalEtudiants,
        totalEnseignants,
        totalTuteurs,
        totalEntreprises,
        totalOffres,
        totalSujets,
        totalCandidatures,
        candidaturesAcceptees,
        candidaturesEnAttente,
        candidaturesRefusees,
        soutenancesPlanifiees
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors du chargement des statistiques.",
      error: error.message
    });
  }
};

export {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAdminDashboard
};
