import CrudManagement from "../../components/CrudManagement";
import * as soutenanceApi from "../../apis/soutenance";
import { soutenanceConfig } from "./managementConfigs";

function SoutenanceManagement() {
  const api = {
    getAll: soutenanceApi.getSoutenances,
    getById: soutenanceApi.getSoutenanceById,
    create: soutenanceApi.createSoutenance,
    update: soutenanceApi.updateSoutenance,
    remove: soutenanceApi.deleteSoutenance
  };

  return <CrudManagement {...soutenanceConfig} api={api} />;
}

export default SoutenanceManagement;