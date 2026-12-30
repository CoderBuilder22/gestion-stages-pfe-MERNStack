import api from "./axios";

// OFFRES PUBLIEES
export const getOffresEtudiant = async () => {
    const response = await api.get("/offres");
    return response.data;
};

// SUJETS DISPONIBLES
export const getSujetsEtudiant = async () => {
    const response = await api.get("/sujets");
    return response.data;
};

// CANDIDATURES DE L'ETUDIANT
export const getCandidaturesEtudiant = async (etudiantId) => {
    const response = await api.get("/candidatures");
    const candidatures = response.data.data || [];

    return {
        ...response.data,
        data: candidatures.filter(
            candidature =>
                candidature.etudiant?._id === etudiantId ||
                candidature.etudiant === etudiantId
        )
    };
};

// SOUMETTRE UNE CANDIDATURE
export const postulerOffre = async (data) => {
    const response = await api.post(
        "/candidatures/cree-candidature",
        data
    );

    return response.data;
};

// DOSSIER DE L'ETUDIANT
export const getDossierEtudiant = async (etudiantId) => {
    const response = await api.get("/dossiers");
    const dossiers = response.data.data || [];

    return dossiers.find(
        dossier =>
            dossier.etudiant?._id === etudiantId ||
            dossier.etudiant === etudiantId
    ) || null;
};


export const getNoteFinaleEtudiant = async (etudiantId) => {
  const response = await api.get(
    `/evaluations/etudiant/${etudiantId}/note`
  );

  return response.data;
};