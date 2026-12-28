import CrudManagement from "../../components/CrudManagement";
import * as offreApi from "../../apis/offreStage";
import { offreConfig } from "./managementConfigs";

function OffreStageManagement() {
  const api = {
    getAll: offreApi.getOffres,
    getById: offreApi.getOffreById,
    create: offreApi.createOffre,
    update: offreApi.updateOffre,
    remove: offreApi.deleteOffre
  };

  return <CrudManagement {...offreConfig} api={api} />;
}

export default OffreStageManagement;