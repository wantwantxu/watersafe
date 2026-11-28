import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "standard-check",
  title: moduleConfigs["standard-check"].title,
  list: ListPanel,
  form: FormModal,
};
