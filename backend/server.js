import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/bd.js";

import authRoutes from "./routes/authRoute.js";
import utilisateurRoutes from "./routes/utilisateurRoute.js";
import entrepriseRoutes from "./routes/entrepriseRoute.js";
import filiereRoutes from "./routes/filiereRoute.js";
import campagneRoutes from "./routes/campagneRoute.js";
import offreStageRoutes from "./routes/offreStageRoute.js";
import sujetPFERoutes from "./routes/sujetPFERoute.js";
import candidatureRoutes from "./routes/candidatureRoute.js";
import soutenanceRoutes from "./routes/soutenanceRoute.js";
import dossierStageRoutes from "./routes/dossierStageRoute.js";
import documentRoutes from "./routes/documentRoute.js";
import demandeEncadrementRoutes from "./routes/demandeEncadrementRoute.js";
import evaluationRoutes from "./routes/evaluationRoute.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRoutes);
app.use("/api/utilisateurs", utilisateurRoutes);
app.use("/api/entreprises", entrepriseRoutes);
app.use("/api/filieres", filiereRoutes);
app.use("/api/campagnes", campagneRoutes);
app.use("/api/offres", offreStageRoutes);
app.use("/api/sujets", sujetPFERoutes);
app.use("/api/candidatures", candidatureRoutes);
app.use("/api/soutenances", soutenanceRoutes);
app.use("/api/dossiers", dossierStageRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/demandes-encadrement", demandeEncadrementRoutes);
app.use("/api/evaluations", evaluationRoutes);

app.get("/", (req, res) => {
  res.send("Backend is running successfully!");
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
  });
