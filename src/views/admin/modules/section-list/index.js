import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "section-list",
  title: moduleConfigs["section-list"].title,
  list: ListPanel,
  form: FormModal,
};
