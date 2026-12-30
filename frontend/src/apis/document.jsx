import api from "./axios";

export const getDocuments = async () => {
  const response = await api.get("/documents");
  return response.data;
};

export const getDocumentsByDossier = async (dossierId) => {
  const response = await api.get(`/documents/dossier/${dossierId}`);
  return response.data;
};

export const uploadDocument = async (formData) => {
  const response = await api.post("/documents/deposer", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const updateDocument = async (id, data) => {
  const response = await api.put(`/documents/modifier-document/${id}`, data);

  return response.data;
};

export const deleteDocument = async (id) => {
  const response = await api.delete(`/documents/supprimer-document/${id}`);

  return response.data;
};

export const getDocumentsEnseignant = async (enseignantId) => {
  const response = await api.get(`/documents/enseignant/${enseignantId}`);

  return response.data;
};

export const updateDocumentStatutEnseignant = async (
  enseignantId,
  documentId,
  statut,
) => {
  const response = await api.put(
    `/documents/enseignant/${enseignantId}/${documentId}/statut`,
    { statut },
  );

  return response.data;
};

export const getDocumentsTuteur = async (tuteurId) => {
  const response = await api.get(`/documents/tuteur/${tuteurId}`);
  return response.data;
};
