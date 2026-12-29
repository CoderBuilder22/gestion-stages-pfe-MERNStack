import api from "./axios";

// Récupérer tous les enseignants
export const getEnseignants = async () => {
  const response = await api.get("/demandes-encadrement/enseignants");
  return response.data;
};

// Envoyer des demandes d'encadrement
export const createDemandeEncadrement = async (data) => {
  const response = await api.post("/demandes-encadrement", data);
  return response.data;
};

// Récupérer les demandes d'un étudiant
export const getDemandesEtudiant = async (etudiantId) => {
  const response = await api.get(
    `/demandes-encadrement/etudiant/${etudiantId}`,
  );
  return response.data;
};

// Récupérer les demandes reçues par un enseignant
export const getDemandesEnseignant = async (enseignantId) => {
  const response = await api.get(
    `/demandes-encadrement/enseignant/${enseignantId}`,
  );
  return response.data;
};

// Accepter ou refuser une demande
export const updateDemandeStatut = async (demandeId, enseignantId, statut) => {
  const response = await api.patch(
    `/demandes-encadrement/${demandeId}/statut`,
    {
      enseignantId,
      statut,
    },
  );

  return response.data;
};
