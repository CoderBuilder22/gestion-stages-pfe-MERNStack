import bcrypt from "bcryptjs";
import { Utilisateur } from "../models/Utilisateur.js";

// LOGIN
const login = async (req, res) => {
  try {
    const { email, motDePasse } = req.body;

    if (!email || !motDePasse) {
      return res.status(400).json({
        message: "Email et mot de passe obligatoires.",
      });
    }

    // retrieve related information from another collection
    const user = await Utilisateur.findOne({ email }).populate("role", "nom");

    if (!user) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect.",
      });
    }

    const passwordMatch = await bcrypt.compare(motDePasse, user.motDePasse);

    if (!passwordMatch) {
      return res.status(401).json({
        message: "mot de passe incorrect.",
      });
    }

    res.status(200).json({
      message: "Connexion réussie.",
      user: {
        id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role.nom,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la connexion.",
      error: error.message,
    });
  }
};

// LOGOUT
const logout = (req, res) => {
  res.status(200).json({
    message: "Déconnexion réussie.",
  });
};

export { login, logout };
