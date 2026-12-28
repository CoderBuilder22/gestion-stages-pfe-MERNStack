import CrudManagement from "../../components/CrudManagement";
import * as filiereApi from "../../apis/filiere";
import { filiereConfig } from "./managementConfigs";

function FiliereManagement() {
  const api = {
    getAll: filiereApi.getFilieres,
    getById: filiereApi.getFiliereById,
    create: filiereApi.createFiliere,
    update: filiereApi.updateFiliere,
    remove: filiereApi.deleteFiliere
  };

  return <CrudManagement {...filiereConfig} api={api} />;
}

export default FiliereManagement;