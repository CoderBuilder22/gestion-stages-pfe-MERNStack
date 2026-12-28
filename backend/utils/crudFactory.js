const createCrudController = (Model, config) => {
  const { fields, populate = [], entityName } = config;

  // GET ALL
  const getAll = async (req, res) => {
    try {
      const documents = await Model.find()
        .populate(populate)
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        count: documents.length,
        data: documents,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: `Erreur lors du chargement des ${entityName}.`,
        error: error.message,
      });
    }
  };

  // GET BY ID
  const getById = async (req, res) => {
    try {
      const document = await Model.findById(req.params.id).populate(populate);

      if (!document) {
        return res.status(404).json({
          success: false,
          message: `${entityName} introuvable.`,
        });
      }

      res.status(200).json({
        success: true,
        data: document,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: `Erreur lors de la récupération de ${entityName}.`,
        error: error.message,
      });
    }
  };

  // CREATE
  const create = async (req, res) => {
    try {
      const data = {};

      fields.forEach((field) => {
        if (req.body[field] !== undefined) {
          data[field] = req.body[field];
        }
      });

      const document = await Model.create(data);

      const result = await Model.findById(document._id).populate(populate);

      res.status(201).json({
        success: true,
        message: `${entityName} créé(e) avec succès.`,
        data: result,
      });
    } catch (error) {
      const status = error.code === 11000 ? 400 : 400;

      res.status(status).json({
        success: false,
        message: `Erreur lors de la création de ${entityName}.`,
        error: error.message,
      });
    }
  };

  // UPDATE
  const update = async (req, res) => {
    try {
      const data = {};

      fields.forEach((field) => {
        if (req.body[field] !== undefined) {
          data[field] = req.body[field];
        }
      });

      if (Object.keys(data).length === 0) {
        return res.status(400).json({
          success: false,
          message: "Aucune donnée à modifier.",
        });
      }

      const document = await Model.findByIdAndUpdate(req.params.id, data, {
        new: true,
        runValidators: true,
      }).populate(populate);

      if (!document) {
        return res.status(404).json({
          success: false,
          message: `${entityName} introuvable.`,
        });
      }

      res.status(200).json({
        success: true,
        message: `${entityName} modifié(e) avec succès.`,
        data: document,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: `Erreur lors de la modification de ${entityName}.`,
        error: error.message,
      });
    }
  };

  // DELETE
  const remove = async (req, res) => {
    try {
      const document = await Model.findByIdAndDelete(req.params.id);

      if (!document) {
        return res.status(404).json({
          success: false,
          message: `${entityName} introuvable.`,
        });
      }

      res.status(200).json({
        success: true,
        message: `${entityName} supprimé(e) avec succès.`,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: `Erreur lors de la suppression de ${entityName}.`,
        error: error.message,
      });
    }
  };

  return {
    getAll,
    getById,
    create,
    update,
    remove,
  };
};

export default createCrudController;
