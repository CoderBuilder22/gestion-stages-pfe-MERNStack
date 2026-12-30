import { useEffect, useState } from "react";

import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../../apis/utilisateur";

import { getFilieres } from "../../apis/filiere";
import { getEntreprises } from "../../apis/entreprise";

import "./UserManagement.css";

const initialForm = {
  nom: "",
  prenom: "",
  email: "",
  motDePasse: "",
  telephone: "",
  role: "Etudiant",
  numeroInscription: "",
  specialite: "",
  niveau: "",
  filiere: "",
  grade: "",
  poste: "",
  entreprise: "",
};

const roles = ["Tous", "Etudiant", "Enseignant", "Tuteur"];

function getList(response) {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.users)) return result.users;
  if (Array.isArray(result?.filieres)) return result.filieres;
  if (Array.isArray(result?.entreprises)) return result.entreprises;

  return [];
}

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [entreprises, setEntreprises] = useState([]);

  const [selectedRole, setSelectedRole] = useState("Tous");
  const [search, setSearch] = useState("");

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const response = await getUsers(
        selectedRole === "Tous" ? "" : selectedRole,
      );

      const allUsers = getList(response);

      // Hide administrator accounts.
      const visibleUsers = allUsers.filter((user) => {
        const role = user.type || user.role?.nom || "";
        return role.toLowerCase() !== "administrateur";
      });

      setUsers(visibleUsers);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement des utilisateurs.",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchRelations = async () => {
    try {
      const [filiereResponse, entrepriseResponse] = await Promise.all([
        getFilieres(),
        getEntreprises(),
      ]);

      setFilieres(getList(filiereResponse));
      setEntreprises(getList(entrepriseResponse));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement des filières et entreprises.",
      );
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [selectedRole]);

  useEffect(() => {
    fetchRelations();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleEdit = (user) => {
    setForm({
      nom: user.nom || "",
      prenom: user.prenom || "",
      email: user.email || "",
      motDePasse: "",
      telephone: user.telephone || "",
      role: user.type || user.role?.nom || "Etudiant",

      numeroInscription: user.numeroInscription || "",
      specialite: user.specialite || "",
      niveau: user.niveau || "",
      filiere: user.filiere?._id || user.filiere || "",

      grade: user.grade || "",
      poste: user.poste || "",

      entreprise: user.entreprise?._id || user.entreprise || "",
    });

    setEditingId(user._id);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const userData = { ...form };

      if (editingId && !userData.motDePasse) {
        delete userData.motDePasse;
      }

      if (form.role !== "Etudiant") {
        delete userData.numeroInscription;
        delete userData.specialite;
        delete userData.niveau;
        delete userData.filiere;
      }

      if (form.role !== "Enseignant") {
        delete userData.grade;
      }

      if (form.role !== "Tuteur") {
        delete userData.poste;
      }

      if (!userData.entreprise) {
        delete userData.entreprise;
      }

      if (editingId) {
        delete userData.role;
        await updateUser(editingId, userData);
      } else {
        await createUser(userData);
      }

      const isEditing = Boolean(editingId);

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

      await fetchUsers();

      setSuccess(
        isEditing
          ? "Utilisateur modifié avec succès."
          : "Utilisateur ajouté avec succès.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Une erreur est survenue lors de l'enregistrement.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteUser(id);
      await fetchUsers();

      setSuccess("Utilisateur supprimé avec succès.");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression.");
    }
  };

  const filteredUsers = users.filter((user) => {
    const fullName = `${user.nom || ""} ${user.prenom || ""}`.toLowerCase();
    const query = search.toLowerCase();

    return (
      fullName.includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.telephone?.includes(search)
    );
  });

  return (
    <div className="container-fluid p-4 user-management">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="mb-1">Gestion des utilisateurs</h2>
          <p className="text-muted mb-0">
            Ajouter, consulter, modifier et supprimer les utilisateurs.
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleAdd}>
          <i className="bi bi-plus-lg me-2"></i>
          Ajouter un utilisateur
        </button>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          ></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible">
          {success}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess("")}
          ></button>
        </div>
      )}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-5">
              <label className="form-label">Filtrer par rôle</label>

              <select
                className="form-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-7">
              <label className="form-label">Rechercher</label>

              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Nom, prénom, email ou téléphone..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              {editingId ? "Modifier un utilisateur" : "Ajouter un utilisateur"}
            </h5>

            <button
              type="button"
              className="btn-close"
              onClick={() => setShowForm(false)}
            ></button>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Nom *</label>
                  <input
                    type="text"
                    name="nom"
                    className="form-control"
                    value={form.nom}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Prénom *</label>
                  <input
                    type="text"
                    name="prenom"
                    className="form-control"
                    value={form.prenom}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Adresse email *</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Mot de passe{" "}
                    {editingId ? "(laisser vide pour conserver)" : "*"}
                  </label>

                  <input
                    type="password"
                    name="motDePasse"
                    className="form-control"
                    value={form.motDePasse}
                    onChange={handleChange}
                    required={!editingId}
                    minLength={6}
                    autoComplete="new-password"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Téléphone</label>
                  <input
                    type="text"
                    name="telephone"
                    className="form-control"
                    value={form.telephone}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Rôle *</label>

                  <select
                    name="role"
                    className="form-select"
                    value={form.role}
                    onChange={handleChange}
                    disabled={!!editingId}
                    required
                  >
                    <option value="Etudiant">Etudiant</option>
                    <option value="Enseignant">Enseignant</option>
                    <option value="Tuteur">Tuteur</option>
                  </select>
                </div>

                {form.role === "Etudiant" && (
                  <>
                    <div className="col-md-6">
                      <label className="form-label">
                        Numéro d'inscription *
                      </label>
                      <input
                        type="text"
                        name="numeroInscription"
                        className="form-control"
                        value={form.numeroInscription}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Spécialité</label>
                      <input
                        type="text"
                        name="specialite"
                        className="form-control"
                        value={form.specialite}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Niveau</label>
                      <input
                        type="text"
                        name="niveau"
                        className="form-control"
                        value={form.niveau}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Filière *</label>
                      <select
                        name="filiere"
                        className="form-select"
                        value={form.filiere}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Sélectionner une filière</option>
                        {filieres.map((filiere) => (
                          <option key={filiere._id} value={filiere._id}>
                            {filiere.nom}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {form.role === "Enseignant" && (
                  <div className="col-md-6">
                    <label className="form-label">Grade</label>
                    <input
                      type="text"
                      name="grade"
                      className="form-control"
                      value={form.grade}
                      onChange={handleChange}
                    />
                  </div>
                )}

                {form.role === "Tuteur" && (
                  <div className="col-md-6">
                    <label className="form-label">Poste</label>
                    <input
                      type="text"
                      name="poste"
                      className="form-control"
                      value={form.poste}
                      onChange={handleChange}
                    />
                  </div>
                )}

                <div className="col-md-6">
                  <label className="form-label">Entreprise</label>
                  <select
                    name="entreprise"
                    className="form-select"
                    value={form.entreprise}
                    onChange={handleChange}
                  >
                    <option value="">Aucune entreprise</option>
                    {entreprises.map((entreprise) => (
                      <option key={entreprise._id} value={entreprise._id}>
                        {entreprise.nom}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-light border"
                  onClick={() => setShowForm(false)}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Enregistrement..."
                    : editingId
                      ? "Enregistrer les modifications"
                      : "Ajouter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Liste des utilisateurs</h5>

          <span className="badge bg-primary">
            {filteredUsers.length} utilisateur(s)
          </span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Nom et prénom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Rôle</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                    <p className="text-muted mt-2 mb-0">
                      Chargement des utilisateurs...
                    </p>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-5">
                    Aucun utilisateur trouvé.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <strong>
                        {user.nom} {user.prenom}
                      </strong>
                    </td>

                    <td>{user.email}</td>
                    <td>{user.telephone || "Non renseigné"}</td>

                    <td>
                      <span className="badge bg-light text-dark border">
                        {user.type || user.role?.nom || "Non défini"}
                      </span>
                    </td>

                    <td>
                      <div className="d-flex justify-content-center gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          title="Modifier"
                          onClick={() => handleEdit(user)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Supprimer"
                          onClick={() => handleDelete(user._id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default UserManagement;
