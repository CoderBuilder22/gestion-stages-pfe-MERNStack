
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import connectDB from "./config/bd.js";
import Role from "./models/Role.js";
import { Administrateur } from "./models/Utilisateur.js";

dotenv.config();

const createAdmin = async () => {
    try {
        await connectDB();

        // Find or create Administrator role
        let role = await Role.findOne({ nom: "Administrateur" });

        if (!role) {
            role = await Role.create({
                nom: "Administrateur"
            });
        }

        const email = "admin2@gmail.com";

        // Check if admin already exists
        const existingAdmin = await Administrateur.findOne({ email });

        if (existingAdmin) {
            console.log("This administrator already exists.");
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash("aaAA1234", 10);

        // Create administrator
        const admin = await Administrateur.create({
            nom: "Admin",
            prenom: "System",
            email,
            motDePasse: hashedPassword,
            telephone: "123456789",
            role: role._id
        });

        console.log("Administrator created successfully!");
        console.log("Email:", admin.email);
        console.log("Password: aaAA1234");
        console.log("Role:", role.nom);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
