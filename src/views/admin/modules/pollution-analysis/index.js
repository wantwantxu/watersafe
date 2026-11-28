import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "pollution-analysis",
  title: moduleConfigs["pollution-analysis"].title,
  list: ListPanel,
  form: FormModal,
};
