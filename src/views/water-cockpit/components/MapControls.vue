<template>
  <div class="map-controls">
    <div class="view-switch" aria-label="地图视图">
      <button :class="{ active: viewMode === '3d' }" @click="$emit('set-view', '3d')">3D</button>
      <button :class="{ active: viewMode === '2d' }" @click="$emit('set-view', '2d')">2D</button>
    </div>

    <div class="control-buttons">
      <button aria-label="放大地图" title="放大" @click="$emit('zoom-in')"><i class="fa-solid fa-plus"></i></button>
      <button aria-label="缩小地图" title="缩小" @click="$emit('zoom-out')"><i class="fa-solid fa-minus"></i></button>
      <button aria-label="复位地图" title="复位" @click="$emit('reset-view')"><i class="fa-solid fa-house"></i></button>
      <button
        :class="{ active: layerPanelOpen }"
        aria-label="图层控制"
        title="图层控制"
        @click="layerPanelOpen = !layerPanelOpen"
      >
        <i class="fa-solid fa-layer-group"></i>
      </button>
    </div>

    <div v-if="layerPanelOpen" class="layer-panel">
      <div class="layer-panel-title">
        <strong>站点图层</strong>
        <button aria-label="关闭图层面板" @click="layerPanelOpen = false"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <label v-for="layer in layerOptions" :key="layer.key">
        <input
          type="checkbox"
          :checked="layer.visible"
          @change="$emit('toggle-layer', { key: layer.key, visible: $event.target.checked })"
        />
        <span class="layer-color" :style="{ background: layer.color }"></span>
        <span>{{ layer.label }}</span>
      </label>
      <p>告警点位独立显示，仍需人工复核。</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

defineProps({
  layerOptions: { type: Array, required: true },
  viewMode: { type: String, default: "3d" },
});

defineEmits(["zoom-in", "zoom-out", "reset-view", "toggle-layer", "set-view"]);

const layerPanelOpen = ref(false);
</script>

<style scoped lang="scss">
.map-controls {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 8;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.view-switch,
.control-buttons {
  display: flex;
  border: 1px solid rgba(88, 193, 245, 0.28);
  background: rgba(4, 25, 47, 0.9);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  backdrop-filter: blur(8px);
}

.view-switch button,
.control-buttons button {
  height: 34px;
  min-width: 34px;
  padding: 0 10px;
  color: #91b5ca;
  border: 0;
  border-right: 1px solid rgba(88, 193, 245, 0.16);
  background: transparent;
  font-size: 11px;
  cursor: pointer;

  &:last-child { border-right: 0; }

  &:hover,
  &.active {
    color: #65e5ff;
    background: rgba(48, 161, 220, 0.2);
  }
}

.control-buttons button.active {
  box-shadow: inset 0 -2px #45cfff;
}

.layer-panel {
  position: absolute;
  top: 42px;
  right: 0;
  width: 218px;
  padding: 12px;
  border: 1px solid rgba(88, 193, 245, 0.32);
  background: rgba(4, 25, 47, 0.96);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.32);
  backdrop-filter: blur(10px);
}

.layer-panel-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  padding-bottom: 9px;
  border-bottom: 1px solid rgba(88, 193, 245, 0.16);

  strong {
    color: #eaf7ff;
    font-size: 12px;
    font-weight: 600;
  }

  button {
    padding: 0;
    color: #7897ac;
    border: 0;
    background: transparent;
    cursor: pointer;
  }
}

.layer-panel label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 2px;
  color: #b9d6e8;
  font-size: 11px;
  cursor: pointer;

  input {
    accent-color: #34dcff;
  }
}

.layer-color {
  width: 8px;
  height: 8px;
}

.layer-panel p {
  margin: 8px 0 0;
  padding-top: 9px;
  color: #6f8da2;
  border-top: 1px solid rgba(88, 193, 245, 0.12);
  font-size: 9px;
  line-height: 1.6;
}

@media (max-width: 620px) {
  .map-controls {
    top: 10px;
    right: 10px;
  }

  .view-switch {
    display: none;
  }
}
</style>
