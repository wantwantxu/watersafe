import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "zero-check",
  title: moduleConfigs["zero-check"].title,
  list: ListPanel,
  form: FormModal,
};
