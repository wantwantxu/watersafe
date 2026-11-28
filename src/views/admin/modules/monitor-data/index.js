import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "monitor-data",
  title: moduleConfigs["monitor-data"].title,
  list: ListPanel,
  form: FormModal,
};
