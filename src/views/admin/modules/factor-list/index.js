import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "factor-list",
  title: moduleConfigs["factor-list"].title,
  list: ListPanel,
  form: FormModal,
};
