import { useEffect, useMemo, useState } from "react";

import {
  getOffres,
  createOffre,
  updateOffre,
  deleteOffre,
} from "../../apis/offreStage";

import { getEntreprises } from "../../apis/entreprise";

function getList(response) {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.entreprises)) return result.entreprises;

  return [];
}

function getId(value) {
  if (!value) return "";
  return typeof value === "object" ? value._id : value;
}

const initialForm = {
  titre: "",
  description: "",
  specialite: "",
  duree: "",
  lieu: "",
  statut: "Brouillon",
  entreprise: "",
};

function TuteurOffres() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [offres, setOffres] = useState([]);
  const [entreprises, setEntreprises] = useState([]);

  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);

      const [offresResponse, entreprisesResponse] = await Promise.all([
        getOffres(),
        getEntreprises(),
      ]);

      const allOffres = getList(offresResponse);

      const myOffres = allOffres.filter(
        (offre) => getId(offre.tuteur) === user?.id,
      );

      setOffres(myOffres);
      setEntreprises(getList(entreprisesResponse));

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Erreur lors du chargement des offres.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAdd = () => {
    resetForm();
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleEdit = (offre) => {
    setFormData({
      titre: offre.titre || "",
      description: offre.description || "",
      specialite: offre.specialite || "",
      duree: offre.duree || "",
      lieu: offre.lieu || "",
      statut: offre.statut || "Brouillon",
      entreprise: getId(offre.entreprise),
    });

    setEditingId(offre._id);
    setShowForm(true);

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!user?.id) {
        throw new Error("Utilisateur introuvable.");
      }

      const data = {
        ...formData,
        tuteur: user.id,
      };

      if (editingId) {
        await updateOffre(editingId, data);
      } else {
        await createOffre(data);
      }

      resetForm();
      await loadData();

      setSuccess(
        editingId
          ? "Offre modifiée avec succès."
          : "Offre ajoutée avec succès.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Erreur lors de l'enregistrement.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette offre ?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteOffre(id);
      await loadData();

      setSuccess("Offre supprimée avec succès.");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression.");
    }
  };

  const filteredOffres = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return offres;

    return offres.filter((offre) =>
      [
        offre.titre,
        offre.specialite,
        offre.lieu,
        offre.statut,
        offre.description,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [offres, search]);

  return (
    <div className="container-fluid">
      {/* HEADER */}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold">Mes offres de stage</h2>
          <p className="text-muted mb-0">
            Gérez vos offres de stage et consultez leur statut.
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleAdd}>
          <i className="bi bi-plus-lg me-2"></i>
          Ajouter une offre
        </button>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}
          <button className="btn-close" onClick={() => setError("")}></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible">
          {success}
          <button className="btn-close" onClick={() => setSuccess("")}></button>
        </div>
      )}

      {/* FORM */}

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white py-3">
            <h5 className="mb-0 fw-bold">
              {editingId ? "Modifier une offre" : "Ajouter une offre"}
            </h5>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">
                    Titre <span className="text-danger">*</span>
                  </label>

                  <input
                    type="text"
                    name="titre"
                    className="form-control"
                    value={formData.titre}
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
                    value={formData.specialite}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Durée</label>

                  <input
                    type="text"
                    name="duree"
                    className="form-control"
                    placeholder="Ex : 3 mois"
                    value={formData.duree}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Lieu</label>

                  <input
                    type="text"
                    name="lieu"
                    className="form-control"
                    value={formData.lieu}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Description</label>

                  <textarea
                    name="description"
                    className="form-control"
                    rows="4"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Entreprise <span className="text-danger">*</span>
                  </label>

                  <select
                    name="entreprise"
                    className="form-select"
                    value={formData.entreprise}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Sélectionner une entreprise</option>

                    {entreprises.map((entreprise) => (
                      <option key={entreprise._id} value={entreprise._id}>
                        {entreprise.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Statut</label>

                  <select
                    name="statut"
                    className="form-select"
                    value={formData.statut}
                    onChange={handleChange}
                  >
                    <option value="Brouillon">Brouillon</option>
                    <option value="Publiee">Publiée</option>
                    <option value="Fermee">Fermée</option>
                  </select>
                </div>
              </div>

              <div className="d-flex gap-2 mt-4">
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

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OFFERS TABLE */}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row align-items-center mb-3">
            <div className="col-md-5">
              <input
                type="search"
                className="form-control"
                placeholder="Rechercher une offre..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-md-7 text-md-end mt-2 mt-md-0">
              <span className="text-muted">
                {filteredOffres.length} offre(s)
              </span>
            </div>
          </div>

          {loading ? (
            <div className="text-center p-4">
              <div className="spinner-border text-primary"></div>
              <p className="mt-2">Chargement des offres...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Titre</th>
                    <th>Entreprise</th>
                    <th>Spécialité</th>
                    <th>Durée</th>
                    <th>Lieu</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOffres.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4">
                        Aucune offre trouvée.
                      </td>
                    </tr>
                  ) : (
                    filteredOffres.map((offre) => (
                      <tr key={offre._id}>
                        <td className="fw-semibold">{offre.titre}</td>

                        <td>{offre.entreprise?.nom || "-"}</td>

                        <td>{offre.specialite || "-"}</td>

                        <td>{offre.duree || "-"}</td>

                        <td>{offre.lieu || "-"}</td>

                        <td>
                          <span
                            className={`badge ${
                              offre.statut === "Publiee"
                                ? "bg-success"
                                : offre.statut === "Fermee"
                                  ? "bg-danger"
                                  : "bg-warning text-dark"
                            }`}
                          >
                            {offre.statut}
                          </span>
                        </td>

                        <td>
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              title="Modifier"
                              onClick={() => handleEdit(offre)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>

                            <button
                              className="btn btn-sm btn-outline-danger"
                              title="Supprimer"
                              onClick={() => handleDelete(offre._id)}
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
          )}
        </div>
      </div>
    </div>
  );
}

export default TuteurOffres;
