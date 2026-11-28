import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "statistics",
  title: moduleConfigs["statistics"].title,
  list: ListPanel,
  form: FormModal,
};
