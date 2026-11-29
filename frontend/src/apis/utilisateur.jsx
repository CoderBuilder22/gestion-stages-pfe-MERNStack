import api from "./axios";

// CREATE USER
export const createUser = async (userData) => {
    const response = await api.post("/utilisateurs/cree-utilisateur", userData);

    return response.data;
};