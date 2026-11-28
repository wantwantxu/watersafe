<template>
  <div class="station-map">
    <div id="water-cockpit-cesium" class="map-canvas"></div>

    <div v-if="loading" class="map-loading">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <span>正在加载水质站点图层…</span>
    </div>

    <div class="map-heading">
      <span class="map-eyebrow">SPATIAL SITUATION</span>
      <h2>湖北省水质站点空间态势</h2>
      <p><i class="fa-solid fa-circle-info"></i> 点击地图点位或右侧清单联动查看</p>
    </div>

    <MapControls
      :layer-options="layerOptions"
      :view-mode="viewMode"
      @zoom-in="zoomIn"
      @zoom-out="zoomOut"
      @reset-view="resetView"
      @toggle-layer="$emit('toggle-layer', $event)"
      @set-view="setView"
    />

    <div class="map-legend">
      <div v-for="layer in layerOptions" :key="layer.key">
        <span class="legend-dot" :style="{ background: layer.color }"></span>
        <span>{{ layer.label }}</span>
      </div>
      <div>
        <span class="legend-dot alert"></span>
        <span>存在超限因子（待复核）</span>
      </div>
    </div>

    <div class="map-status">
      <span><i class="fa-solid fa-database"></i> 当前显示 {{ visibleStationIds.length }} 个演示站点</span>
      <span>瞬时参考值 ≠ 正式水质评价</span>
    </div>

    <StationTooltip
      :show="tooltip.show"
      :x="tooltip.x"
      :y="tooltip.y"
      :station="tooltip.station"
    />
  </div>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import MapControls from "./MapControls.vue";
import StationTooltip from "./map/StationTooltip.vue";
import {
  applyTianDiTuSatellite,
  createStationHoverHandler,
  createStationLayerManager,
  initHubeiView,
} from "./map/station-layer";

const props = defineProps({
  stations: { type: Array, required: true },
  layerOptions: { type: Array, required: true },
  visibleStationIds: { type: Array, required: true },
  selectedStationId: { type: String, default: "" },
  focusKey: { type: Number, default: 0 },
});

const emit = defineEmits(["toggle-layer", "select-station"]);

Cesium.Ion.defaultAccessToken = process.env.VUE_APP_CESIUM_ION_TOKEN || "";
window.CESIUM_BASE_URL = "./CesiumUnminified/";

const loading = ref(true);
const viewMode = ref("3d");
const tooltip = reactive({ show: false, x: 0, y: 0, station: null });

let viewer = null;
let stationLayerManager = null;
let destroyHoverHandler = null;
let clickHandler = null;
let selectionEntity = null;

function applyLayerVisibility() {
  if (!stationLayerManager) return;
  props.layerOptions.forEach((layer) => {
    stationLayerManager.setLayerVisible(layer.key, layer.visible);
  });
}

function applyStationVisibility() {
  if (!stationLayerManager) return;
  const visibleIds = new Set(props.visibleStationIds);
  props.stations.forEach((station) => {
    stationLayerManager.setStationVisible(station.id, visibleIds.has(station.id));
  });
}

function highlightSelectedStation() {
  if (!viewer || viewer.isDestroyed()) return;
  if (selectionEntity) {
    viewer.entities.remove(selectionEntity);
    selectionEntity = null;
  }
  const station = props.stations.find((item) => item.id === props.selectedStationId);
  if (!station) return;
  selectionEntity = viewer.entities.add({
    position: Cesium.Cartesian3.fromDegrees(station.lon, station.lat),
    point: {
      pixelSize: 25,
      color: Cesium.Color.TRANSPARENT,
      outlineColor: Cesium.Color.fromCssColorString("#ffffff"),
      outlineWidth: 2,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    },
  });
}

function focusSelectedStation() {
  if (!stationLayerManager || !props.selectedStationId) return;
  stationLayerManager.focusStation(props.selectedStationId);
  highlightSelectedStation();
}

function initMap() {
  viewer = new Cesium.Viewer("water-cockpit-cesium", {
    animation: false,
    timeline: false,
    baseLayer: false,
    baseLayerPicker: false,
    geocoder: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    homeButton: false,
    fullscreenButton: false,
    selectionIndicator: false,
  });

  applyTianDiTuSatellite(viewer);
  viewer.scene.globe.depthTestAgainstTerrain = true;
  viewer.infoBox.frame.style.display = "none";
  viewer.infoBox.container.style.display = "none";
  viewer.infoBox.viewModel.showInfo = false;

  stationLayerManager = createStationLayerManager(viewer, props.stations);
  applyLayerVisibility();

  destroyHoverHandler = createStationHoverHandler(viewer, (hover) => {
    const rect = viewer.scene.canvas.getBoundingClientRect();
    tooltip.show = hover.show;
    tooltip.x = rect.left + hover.x;
    tooltip.y = rect.top + hover.y;
    tooltip.station = hover.station;
  });

  clickHandler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
  clickHandler.setInputAction((movement) => {
    const picked = viewer.scene.pick(movement.position);
    const station = picked?.id?.stationData;
    if (station) emit("select-station", station.id);
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

  loading.value = false;
  initHubeiView(viewer);
  nextTick(() => {
    applyStationVisibility();
    focusSelectedStation();
  });
}

function zoomIn() {
  if (viewer && !viewer.isDestroyed()) viewer.camera.zoomIn(120000);
}

function zoomOut() {
  if (viewer && !viewer.isDestroyed()) viewer.camera.zoomOut(120000);
}

function resetView() {
  if (viewer && !viewer.isDestroyed()) initHubeiView(viewer);
}

function focusFilteredStations() {
  if (!viewer || viewer.isDestroyed() || !stationLayerManager) return;
  const visibleIds = new Set(props.visibleStationIds);
  const targets = props.stations.filter((station) => visibleIds.has(station.id));
  if (!targets.length) return;
  if (targets.length === 1) {
    stationLayerManager.focusStation(targets[0].id);
    return;
  }
  const west = Math.min(...targets.map((station) => station.lon)) - 0.18;
  const south = Math.min(...targets.map((station) => station.lat)) - 0.18;
  const east = Math.max(...targets.map((station) => station.lon)) + 0.18;
  const north = Math.max(...targets.map((station) => station.lat)) + 0.18;
  viewer.camera.flyTo({
    destination: Cesium.Rectangle.fromDegrees(west, south, east, north),
    duration: 0.9,
  });
}

function setView(mode) {
  if (!viewer || viewer.isDestroyed()) return;
  viewMode.value = mode;
  if (mode === "2d") {
    viewer.scene.morphTo2D(0.8);
  } else {
    viewer.scene.morphTo3D(0.8);
  }
}

watch(
  () => props.layerOptions.map((layer) => `${layer.key}:${layer.visible}`).join(","),
  applyLayerVisibility
);

watch(
  () => props.visibleStationIds.join(","),
  applyStationVisibility
);

watch(
  () => props.selectedStationId,
  focusSelectedStation
);

watch(
  () => props.focusKey,
  (value, previousValue) => {
    if (value !== previousValue) nextTick(focusFilteredStations);
  }
);

onMounted(initMap);

onUnmounted(() => {
  if (clickHandler) {
    clickHandler.destroy();
    clickHandler = null;
  }
  if (destroyHoverHandler) {
    destroyHoverHandler();
    destroyHoverHandler = null;
  }
  if (selectionEntity && viewer && !viewer.isDestroyed()) {
    viewer.entities.remove(selectionEntity);
    selectionEntity = null;
  }
  if (stationLayerManager) {
    stationLayerManager.destroy();
    stationLayerManager = null;
  }
  if (viewer && !viewer.isDestroyed()) {
    viewer.entities.removeAll();
    viewer.destroy();
    viewer = null;
  }
});
</script>

<style scoped lang="scss">
.station-map,
.map-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.map-canvas {
  background: #061a2e;
}

.map-loading {
  position: absolute;
  inset: 0;
  z-index: 12;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #65e5ff;
  background: rgba(3, 20, 39, 0.94);
  font-size: 13px;
}

.map-heading {
  position: absolute;
  top: 16px;
  left: 18px;
  z-index: 6;
  max-width: calc(100% - 280px);
  padding: 12px 15px;
  border-left: 2px solid #45cfff;
  background: linear-gradient(90deg, rgba(3, 24, 46, 0.9), rgba(3, 24, 46, 0.2));
  pointer-events: none;

  .map-eyebrow {
    color: #3fbbf0;
    font-size: 8px;
    letter-spacing: 2px;
  }

  h2 {
    margin: 5px 0 6px;
    color: #eaf7ff;
    font-size: 16px;
    font-weight: 600;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.7);
  }

  p {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    color: #91b5ca;
    font-size: 10px;
  }

  i { color: #45cfff; }
}

.map-legend {
  position: absolute;
  left: 18px;
  bottom: 42px;
  z-index: 6;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  max-width: calc(100% - 36px);
  padding: 9px 12px;
  border: 1px solid rgba(88, 193, 245, 0.22);
  background: rgba(4, 25, 47, 0.86);
  backdrop-filter: blur(8px);

  > div {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #a9c9dc;
    font-size: 9px;
  }
}

.legend-dot {
  width: 7px;
  height: 7px;
  display: inline-block;

  &.alert {
    border-radius: 50% !important;
    background: #ff6464;
    box-shadow: 0 0 0 4px rgba(255, 100, 100, 0.16);
    animation: alert-pulse 1.8s infinite;
  }
}

.map-status {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 6;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 14px;
  color: #7897ac;
  border-top: 1px solid rgba(88, 193, 245, 0.18);
  background: rgba(3, 22, 42, 0.9);
  font-size: 9px;

  span {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  i { color: #45cfff; }
}

:deep(.cesium-widget-credits),
:deep(.cesium-navigation-controls) {
  display: none;
}

@keyframes alert-pulse {
  50% { box-shadow: 0 0 0 7px rgba(255, 100, 100, 0.04); }
}

@media (max-width: 620px) {
  .map-heading {
    top: 10px;
    left: 10px;
    max-width: calc(100% - 150px);
    padding: 9px 10px;

    h2 { font-size: 13px; }
    p { display: none; }
  }

  .map-status span:last-child {
    display: none;
  }
}
</style>
