import * as entrepriseApi from "../../apis/entreprise";
import * as filiereApi from "../../apis/filiere";
import * as campagneApi from "../../apis/campagne";
import * as offreApi from "../../apis/offreStage";
import * as sujetApi from "../../apis/sujetPFE";
import * as utilisateurApi from "../../apis/utilisateur";
import * as dossierStageApi from "../../apis/dossierStage";
import * as candidatureApi from "../../apis/candidature";
import * as soutenanceApi from "../../apis/soutenance";

// ENTREPRISES
export const entrepriseConfig = {
  title: "Gestion des entreprises",

  fields: [
    {
      name: "nom",
      label: "Nom de l'entreprise",
      required: true,
    },
    {
      name: "adresse",
      label: "Adresse",
      required: true,
    },
    {
      name: "secteur",
      label: "Secteur d'activité",
    },
    {
      name: "email",
      label: "Adresse email",
      type: "email",
      required: true,
    },
  ],

  columns: [
    { name: "nom", label: "Entreprise" },
    { name: "adresse", label: "Adresse" },
    { name: "secteur", label: "Secteur" },
    { name: "email", label: "Email" },
  ],

  searchFields: ["nom", "adresse", "secteur", "email"],
};

// FILIÈRES
export const filiereConfig = {
  title: "Gestion des filières",

  fields: [
    {
      name: "nom",
      label: "Nom de la filière",
      required: true,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      fullWidth: true,
    },
  ],

  columns: [
    { name: "nom", label: "Filière" },
    { name: "description", label: "Description" },
  ],

  searchFields: ["nom", "description"],
};

// CAMPAGNES
export const campagneConfig = {
  title: "Gestion des campagnes",

  fields: [
    {
      name: "nom",
      label: "Nom de la campagne",
      required: true,
    },
    {
      name: "dateDebut",
      label: "Date de début",
      type: "date",
      required: true,
    },
    {
      name: "dateFin",
      label: "Date de fin",
      type: "date",
      required: true,
    },
    {
      name: "statut",
      label: "Statut",
      type: "select",
      options: [
        { value: "Planifiee", label: "Planifiée" },
        { value: "En cours", label: "En cours" },
        { value: "Terminee", label: "Terminée" },
      ],
    },
    {
      name: "entreprise",
      label: "Entreprise",
      type: "relation",
      optionsApi: entrepriseApi.getEntreprises,
      optionLabel: "nom",
    },
    {
      name: "filiere",
      label: "Filière",
      type: "relation",
      optionsApi: filiereApi.getFilieres,
      optionLabel: "nom",
    },
  ],

  columns: [
    { name: "nom", label: "Campagne" },
    { name: "dateDebut", label: "Date début", type: "date" },
    { name: "dateFin", label: "Date fin", type: "date" },
    { name: "statut", label: "Statut" },
    { name: "entreprise", label: "Entreprise" },
    { name: "filiere", label: "Filière" },
  ],

  searchFields: ["nom", "statut"],
};

// OFFRES DE STAGE
export const offreConfig = {
  title: "Gestion des offres de stage",

  fields: [
    {
      name: "titre",
      label: "Titre",
      required: true,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      fullWidth: true,
    },
    {
      name: "specialite",
      label: "Spécialité",
    },
    {
      name: "duree",
      label: "Durée",
    },
    {
      name: "lieu",
      label: "Lieu",
    },
    {
      name: "datePublication",
      label: "Date de publication",
      type: "date",
    },
    {
      name: "statut",
      label: "Statut",
      type: "select",
      options: [
        { value: "Brouillon", label: "Brouillon" },
        { value: "Publiee", label: "Publiée" },
        { value: "Fermee", label: "Fermée" },
      ],
    },
    {
      name: "entreprise",
      label: "Entreprise",
      type: "relation",
      optionsApi: entrepriseApi.getEntreprises,
      optionLabel: "nom",
      required: true,
    },
    {
      name: "campagne",
      label: "Campagne",
      type: "relation",
      optionsApi: campagneApi.getCampagnes,
      optionLabel: "nom",
    },
    {
      name: "filiere",
      label: "Filière",
      type: "relation",
      optionsApi: filiereApi.getFilieres,
      optionLabel: "nom",
    },
    {
      name: "tuteur",
      label: "Tuteur",
      type: "relation",
      optionsApi: () => utilisateurApi.getUsers("Tuteur"),
      optionLabel: (user) => `${user.nom} ${user.prenom}`,
    },
  ],

  columns: [
    { name: "titre", label: "Titre" },
    { name: "entreprise", label: "Entreprise" },
    { name: "specialite", label: "Spécialité" },
    { name: "duree", label: "Durée" },
    { name: "lieu", label: "Lieu" },
    { name: "statut", label: "Statut" },
  ],

  searchFields: ["titre", "specialite", "lieu", "statut"],
};

// SUJETS PFE
export const sujetConfig = {
  title: "Gestion des sujets PFE",

  fields: [
    {
      name: "titre",
      label: "Titre du sujet",
      required: true,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      fullWidth: true,
    },
    {
      name: "competences",
      label: "Compétences",
      type: "array",
      placeholder: "React, Node.js, MongoDB",
      help: "Séparer les compétences par des virgules.",
    },
    {
      name: "statut",
      label: "Statut",
      type: "select",
      options: [
        { value: "Disponible", label: "Disponible" },
        { value: "Propose", label: "Proposé" },
        { value: "Attribue", label: "Attribué" },
        { value: "Archive", label: "Archivé" },
      ],
    },
    {
      name: "entreprise",
      label: "Entreprise",
      type: "relation",
      optionsApi: entrepriseApi.getEntreprises,
      optionLabel: "nom",
    },
    {
      name: "campagne",
      label: "Campagne",
      type: "relation",
      optionsApi: campagneApi.getCampagnes,
      optionLabel: "nom",
    },
    {
      name: "filiere",
      label: "Filière",
      type: "relation",
      optionsApi: filiereApi.getFilieres,
      optionLabel: "nom",
    },
    {
      name: "enseignant",
      label: "Enseignant",
      type: "relation",
      optionsApi: () => utilisateurApi.getUsers("Enseignant"),
      optionLabel: (user) => `${user.nom} ${user.prenom}`,
    },
  ],

  columns: [
    { name: "titre", label: "Sujet" },
    { name: "competences", label: "Compétences" },
    { name: "statut", label: "Statut" },
    { name: "entreprise", label: "Entreprise" },
    { name: "filiere", label: "Filière" },
    { name: "enseignant", label: "Enseignant" },
  ],

  searchFields: ["titre", "competences", "statut"],
};

// CANDIDATURES
export const candidatureConfig = {
  title: "Gestion des candidatures",

  fields: [
    {
      name: "dateCandidature",
      label: "Date de candidature",
      type: "date",
    },
    {
      name: "statut",
      label: "Statut",
      type: "select",
      options: [
        { value: "En attente", label: "En attente" },
        { value: "Acceptee", label: "Acceptée" },
        { value: "Refusee", label: "Refusée" },
      ],
    },
    {
      name: "decision",
      label: "Décision",
      type: "textarea",
      fullWidth: true,
    },
    {
      name: "etudiant",
      label: "Étudiant",
      type: "relation",
      optionsApi: () => utilisateurApi.getUsers("Etudiant"),
      optionLabel: (user) =>
        `${user.nom} ${user.prenom} (${user.numeroInscription || user.email})`,
      required: true,
    },
    {
      name: "offreStage",
      label: "Offre de stage",
      type: "relation",
      optionsApi: offreApi.getOffres,
      optionLabel: "titre",
    },
    {
      name: "sujetPFE",
      label: "Sujet PFE",
      type: "relation",
      optionsApi: sujetApi.getSujets,
      optionLabel: "titre",
    },
  ],

  columns: [
    { name: "etudiant", label: "Étudiant" },
    { name: "offreStage", label: "Offre de stage" },
    { name: "sujetPFE", label: "Sujet PFE" },
    { name: "dateCandidature", label: "Date", type: "date" },
    { name: "statut", label: "Statut" },
  ],

  searchFields: ["statut", "decision"],
};

// DOSSIERS DE STAGE
export const dossierStageConfig = {
  title: "Gestion des dossiers de stage",

  fields: [
    {
      name: "statut",
      label: "Statut",
      type: "select",
      options: [
        { value: "En cours", label: "En cours" },
        { value: "Valide", label: "Validé" },
        { value: "Refuse", label: "Refusé" },
      ],
    },
    {
      name: "remarques",
      label: "Remarques",
      type: "textarea",
      fullWidth: true,
    },
    {
      name: "candidature",
      label: "Candidature",
      type: "relation",
      optionsApi: candidatureApi.getCandidatures,
      optionLabel: (candidature) => {
        const etudiant = candidature.etudiant;

        return etudiant
          ? `${etudiant.prenom} ${etudiant.nom}`
          : `Candidature ${candidature._id}`;
      },
      required: true,
    },
    {
      name: "etudiant",
      label: "Étudiant",
      type: "relation",
      optionsApi: () => utilisateurApi.getUsers("Etudiant"),
      optionLabel: (user) => `${user.prenom} ${user.nom}`,
      required: true,
    },
  ],

  columns: [
    {
      name: "etudiant",
      label: "Étudiant",
      render: (etudiant) =>
        etudiant ? `${etudiant.prenom} ${etudiant.nom}` : "-",
    },
    {
      name: "candidature",
      label: "Candidature",
      render: (candidature) => {
        const etudiant = candidature?.etudiant;

        return etudiant ? `${etudiant.prenom} ${etudiant.nom}` : "-";
      },
    },
    {
      name: "dateCreation",
      label: "Date de création",
      type: "date",
    },
    {
      name: "statut",
      label: "Statut",
    },
    {
      name: "remarques",
      label: "Remarques",
    },
  ],

  searchFields: ["statut", "remarques"],
};

// SOUTENANCES

export const soutenanceConfig = {
  title: "Gestion des soutenances",

  fields: [
    {
      name: "date",
      label: "Date",
      type: "date",
      required: true,
    },
    {
      name: "heure",
      label: "Heure",
      type: "time",
      required: true,
    },
    {
      name: "salle",
      label: "Salle",
      required: true,
    },
    {
      name: "statut",
      label: "Statut",
      type: "select",
      options: [
        { value: "Planifiee", label: "Planifiée" },
        { value: "Effectuee", label: "Effectuée" },
        { value: "Annulee", label: "Annulée" },
      ],
    },
    {
      name: "dossierStage",
      label: "Dossier de stage",
      type: "relation",
      optionsApi: dossierStageApi.getDossiers,

      optionLabel: (dossier) => {
        const etudiant = dossier.etudiant;

        return etudiant
          ? `Dossier de ${etudiant.prenom} ${etudiant.nom}`
          : `Dossier ${dossier._id}`;
      },

      required: true,
    },
    {
      name: "participants",
      label: "Participants (Jury, Enseignant, Tuteur)",
      type: "relation-multiple",

      optionsApi: async () => {
        const [jurys, enseignants, tuteurs] = await Promise.all([
          utilisateurApi.getUsers("Jury"),
          utilisateurApi.getUsers("Enseignant"),
          utilisateurApi.getUsers("Tuteur"),
        ]);

        const getUsersList = (response) => {
          const data = response?.data ?? response;
          return Array.isArray(data) ? data : data?.data || data?.users || [];
        };

        return [
          ...getUsersList(jurys),
          ...getUsersList(enseignants),
          ...getUsersList(tuteurs),
        ];
      },

      optionLabel: (user) => `${user.nom} ${user.prenom} (${user.type})`,
    },
  ],

  columns: [
    {
      name: "date",
      label: "Date",
      type: "date",
    },
    {
      name: "heure",
      label: "Heure",
    },
    {
      name: "salle",
      label: "Salle",
    },
    {
      name: "statut",
      label: "Statut",
    },
    {
      name: "dossierStage",
      label: "Dossier de stage",
    },
    {
      name: "participants",
      label: "Participants",
      render: (participants) => {
        if (!Array.isArray(participants) || !participants.length) {
          return "Aucun participant";
        }

        return participants
          .map((user) => `${user.prenom} ${user.nom} (${user.type})`)
          .join(", ");
      },
    },
  ],

  searchFields: ["salle", "statut", "heure"],
};
