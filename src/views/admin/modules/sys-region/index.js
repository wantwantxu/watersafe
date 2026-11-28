import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "sys-region",
  title: moduleConfigs["sys-region"].title,
  list: ListPanel,
  form: FormModal,
};
