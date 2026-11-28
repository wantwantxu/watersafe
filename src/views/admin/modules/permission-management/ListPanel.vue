<template>
  <AdminListPanel :page="page" :action-icon="actionIcon" :tag-class="tagClass" @action-click="$emit('action-click', $event)" />
</template>

<script setup>
import { computed } from "vue";
import AdminListPanel from "../../components/AdminListPanel.vue";
import { moduleConfigs } from "../module-configs";

defineProps({
  actionIcon: {
    type: Function,
    required: true,
  },
  tagClass: {
    type: Function,
    required: true,
  },
});

defineEmits(["action-click"]);

const page = computed(() => moduleConfigs["permission-management"]);
</script>
