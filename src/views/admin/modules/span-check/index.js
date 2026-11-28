import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "span-check",
  title: moduleConfigs["span-check"].title,
  list: ListPanel,
  form: FormModal,
};
