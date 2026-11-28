<template>
  <main class="cockpit-page">
    <CockpitHeader @back="goBack" />

    <div class="cockpit-body">
      <AnalyticsPanel
        :total-count="totalCount"
        :exceeded-stations="exceededStations"
        :pending-stations="pendingStations"
        :reviewed-count="reviewedCount"
        :exceeded-factor-count="exceededFactorCount"
        :category-stats="categoryStats"
        :factor-stats="factorStats"
        :type-stats="typeStats"
        :active-status="activeStatus"
        :selected-category="selectedCategory"
        :selected-type="selectedType"
        :selected-factor="selectedFactor"
        :has-active-filters="hasActiveFilters"
        @status-select="selectStatus"
        @category-select="selectCategory"
        @type-select="selectType"
        @factor-select="selectFactor"
        @reset-filters="resetFilters"
      />

      <section class="map-workspace" aria-label="水质监测地图工作区">
        <StationMap
          :stations="stations"
          :layer-options="legendLayers"
          :visible-station-ids="visibleStationIds"
          :selected-station-id="selectedStationId"
          :focus-key="mapFocusKey"
          @toggle-layer="handleToggleLayer"
          @select-station="selectStation"
        />
        <StationDetail
          v-if="selectedStation"
          :station="selectedStation"
          @close="selectedStationId = ''"
          @review="submitReview"
        />
      </section>

      <StationPanel
        :filtered-stations="filteredStations"
        :total-count="totalCount"
        :pending-count="pendingStations.length"
        :reviewed-count="reviewedCount"
        :exceeded-count="exceededStations.length"
        :selected-station-id="selectedStationId"
        :selected-factor="selectedFactor"
        :selected-category="selectedCategory"
        :selected-type="selectedType"
        :query="stationQuery"
        :status="activeStatus"
        @update:query="stationQuery = $event"
        @update:status="selectStatus"
        @factor-select="selectFactor"
        @category-select="selectCategory"
        @type-select="selectType"
        @select-station="selectStation"
      />
    </div>
  </main>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import AnalyticsPanel from "./components/AnalyticsPanel.vue";
import CockpitHeader from "./components/CockpitHeader.vue";
import StationDetail from "./components/StationDetail.vue";
import StationMap from "./components/StationMap.vue";
import StationPanel from "./components/StationPanel.vue";
import { useCockpitData } from "./useCockpitData";

const router = useRouter();
const reviewRecords = reactive({});
const {
  stations,
  totalCount,
  pendingStations,
  exceededStations,
  exceededFactorCount,
  reviewedCount,
  typeStats,
  categoryStats,
  factorStats,
} = useCockpitData(reviewRecords);

const selectedStationId = ref("");
const selectedFactor = ref("");
const selectedCategory = ref("");
const selectedType = ref("");
const activeStatus = ref("all");
const stationQuery = ref("");
const mapFocusKey = ref(0);
const layerVisible = reactive({
  surface: true,
  groundwater: true,
  drinking: true,
  outfall: true,
});

const selectedStation = computed(() =>
  stations.value.find((station) => station.id === selectedStationId.value) || null
);

const filteredStations = computed(() => {
  const keyword = stationQuery.value.trim().toLowerCase();
  return stations.value.filter((station) => {
    const matchesQuery =
      !keyword ||
      `${station.name} ${station.id} ${station.basin}`.toLowerCase().includes(keyword);
    const matchesStatus =
      activeStatus.value === "all" ||
      (activeStatus.value === "exceeded" && station.polluted) ||
      (activeStatus.value === "pending" && station.reviewStatus === "待复核") ||
      (activeStatus.value === "reviewed" && station.reviewStatus !== "待复核");
    const matchesCategory =
      !selectedCategory.value || station.waterQualityType === selectedCategory.value;
    const matchesType = !selectedType.value || station.type === selectedType.value;
    const matchesFactor =
      !selectedFactor.value ||
      station.factors.some(
        (factor) => factor.name === selectedFactor.value && factor.exceeded
      );
    return matchesQuery && matchesStatus && matchesCategory && matchesType && matchesFactor;
  });
});

const visibleStationIds = computed(() => {
  const ids = filteredStations.value.map((station) => station.id);
  if (selectedStationId.value && !ids.includes(selectedStationId.value)) {
    ids.push(selectedStationId.value);
  }
  return ids;
});

const legendLayers = computed(() =>
  typeStats.value.map((item) => ({
    ...item,
    visible: layerVisible[item.key],
  }))
);

const hasActiveFilters = computed(() =>
  Boolean(
    stationQuery.value ||
      selectedFactor.value ||
      selectedCategory.value ||
      selectedType.value ||
      activeStatus.value !== "all"
  )
);

function prepareMapFocus() {
  Object.keys(layerVisible).forEach((key) => {
    layerVisible[key] = true;
  });
  selectedStationId.value = "";
  mapFocusKey.value += 1;
}

function selectStatus(status) {
  activeStatus.value = status;
  prepareMapFocus();
}

function selectCategory(label) {
  selectedCategory.value = selectedCategory.value === label ? "" : label;
  prepareMapFocus();
}

function selectType(type) {
  selectedType.value = selectedType.value === type ? "" : type;
  prepareMapFocus();
}

function selectFactor(name) {
  selectedFactor.value = selectedFactor.value === name ? "" : name;
  prepareMapFocus();
}

function resetFilters() {
  stationQuery.value = "";
  activeStatus.value = "all";
  selectedCategory.value = "";
  selectedType.value = "";
  selectedFactor.value = "";
  prepareMapFocus();
}

function selectStation(id) {
  const station = stations.value.find((item) => item.id === id);
  if (!station) return;
  layerVisible[station.type] = true;
  selectedStationId.value = id;
}

function handleToggleLayer({ key, visible }) {
  layerVisible[key] = visible;
}

function submitReview({ id, opinion }) {
  reviewRecords[id] = {
    reviewer: "演示管理员",
    reviewedAt: new Date().toLocaleString("zh-CN", { hour12: false }),
    opinion,
    result: "审核通过",
  };
}

function goBack() {
  router.push("/admin");
}
</script>

<style scoped lang="scss">
.cockpit-page,
.cockpit-page * {
  box-sizing: border-box;
}

.cockpit-page {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #eaf7ff;
  background: #03172c;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;
}

.cockpit-body {
  min-height: 0;
  flex: 1;
  display: grid;
  grid-template-columns: 296px minmax(0, 1fr) 328px;
  grid-template-rows: minmax(0, 1fr);
  overflow: hidden;
}

.analytics-panel {
  border-right: 1px solid rgba(79, 183, 232, 0.2);
}

.station-panel {
  border-left: 1px solid rgba(79, 183, 232, 0.2);
}

.map-workspace {
  position: relative;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #061a2e;
}

@media (max-width: 1180px) {
  .cockpit-body {
    grid-template-columns: 270px minmax(0, 1fr) 300px;
  }
}

@media (max-width: 900px) {
  .cockpit-page {
    height: auto;
    min-height: 100vh;
    overflow: visible;
  }

  .cockpit-body {
    flex: none;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: 58vh auto;
  }

  .map-workspace {
    grid-column: 1 / -1;
    grid-row: 1;
    min-height: 420px;
  }

  .analytics-panel,
  .station-panel {
    height: auto;
    max-height: none;
    border: 0;
  }

  .analytics-panel {
    grid-column: 1;
    grid-row: 2;
    border-right: 1px solid rgba(79, 183, 232, 0.2);
  }

  .station-panel {
    grid-column: 2;
    grid-row: 2;
  }
}

@media (max-width: 620px) {
  .cockpit-body {
    display: flex;
    flex-direction: column;
  }

  .map-workspace {
    order: 0;
    height: 56vh;
    min-height: 380px;
  }

  .analytics-panel {
    order: 1;
  }

  .station-panel {
    order: 2;
  }
}
</style>
