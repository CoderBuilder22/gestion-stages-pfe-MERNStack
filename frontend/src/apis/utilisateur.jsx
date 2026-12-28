import api from "./axios";

// CREATE USER
export const createUser = async (userData) => {
  const response = await api.post("/utilisateurs/cree-utilisateur", userData);

  return response.data;
};

// GET ALL USERS / FILTER BY ROLE
export const getUsers = async (role = "") => {
  const response = await api.get("/utilisateurs/liste-utilisateurs", {
    params: role ? { role } : {},
  });

  return response.data;
};

// GET USER BY ID
export const getUserById = async (id) => {
  const response = await api.get(`/utilisateurs/utilisateur/${id}`);

  return response.data;
};

// UPDATE USER
export const updateUser = async (id, userData) => {
  const response = await api.put(
    `/utilisateurs/modifier-utilisateur/${id}`,
    userData,
  );

  return response.data;
};

// DELETE USER
export const deleteUser = async (id) => {
  const response = await api.delete(
    `/utilisateurs/supprimer-utilisateur/${id}`,
  );

  return response.data;
};

// GET ADMIN DASHBOARD STATISTICS
export const getAdminDashboard = async () => {
  const response = await api.get("/utilisateurs/dashboard/admin");

  return response.data;
};
