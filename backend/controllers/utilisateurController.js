import bcrypt from "bcryptjs";
import Role from "../models/Role.js";
import {
    Utilisateur,
    Etudiant,
    Enseignant,
    Tuteur,
    Administrateur
} from "../models/Utilisateur.js";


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

        const existingUser = await Utilisateur.findOne({ email });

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

        const models = {
            Etudiant,
            Enseignant,
            Tuteur,
            Administrateur
        };

        const UserModel = models[roleName] || Utilisateur;

        const hashedPassword = await bcrypt.hash(motDePasse, 10);

        const userData = {
            nom,
            prenom,
            email,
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

        res.status(201).json({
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
        res.status(500).json({
            message: "Erreur lors de la création de l'utilisateur.",
            error: error.message
        });
    }
};

export { createUser };
