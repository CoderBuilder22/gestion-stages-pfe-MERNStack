import CrudManagement from "../../components/CrudManagement";
import * as campagneApi from "../../apis/campagne";
import { campagneConfig } from "./managementConfigs";

function CampagneManagement() {
  const api = {
    getAll: campagneApi.getCampagnes,
    getById: campagneApi.getCampagneById,
    create: campagneApi.createCampagne,
    update: campagneApi.updateCampagne,
    remove: campagneApi.deleteCampagne
  };

  return <CrudManagement {...campagneConfig} api={api} />;
}

export default CampagneManagement;