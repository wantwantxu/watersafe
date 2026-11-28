import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "sys-user",
  title: moduleConfigs["sys-user"].title,
  list: ListPanel,
  form: FormModal,
};
