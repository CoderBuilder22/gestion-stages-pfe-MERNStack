import api from "./axios";

// LOGIN
export const login = async (email, motDePasse) => {
    const response = await api.post("/auth/login", {
        email,
        motDePasse
    });

    return response.data;
};

// LOGOUT
export const logout = async () => {
    const response = await api.post("/auth/logout");

    return response.data;
};