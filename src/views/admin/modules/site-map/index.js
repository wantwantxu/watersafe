import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "site-map",
  title: moduleConfigs["site-map"].title,
  list: ListPanel,
  form: FormModal,
};
