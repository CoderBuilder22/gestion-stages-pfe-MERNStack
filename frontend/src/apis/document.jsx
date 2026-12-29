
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
    const response = await api.post(
        "/documents/deposer",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );

    return response.data;
};

export const updateDocument = async (id, data) => {
    const response = await api.put(
        `/documents/modifier-document/${id}`,
        data
    );

    return response.data;
};

export const deleteDocument = async (id) => {
    const response = await api.delete(
        `/documents/supprimer-document/${id}`
    );

    return response.data;
};
