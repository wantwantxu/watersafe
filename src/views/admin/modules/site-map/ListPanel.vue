<template>
  <section class="search-panel">
    <div class="search-item">
      <label>站点关键字</label>
      <input v-model="keyword" type="text" class="input-text" style="width: 220px" placeholder="站点名称/编码/河流" />
    </div>
    <div class="search-item">
      <label>状态</label>
      <select v-model="statusFilter" class="input-text" style="width: 160px">
        <option>全部</option>
        <option>正常</option>
        <option>超标</option>
      </select>
    </div>
    <div style="display: flex; gap: 12px; margin-left: auto">
      <button class="btn btn-primary" @click="applyFilter"><i class="fa-solid fa-magnifying-glass"></i> 查询</button>
      <button class="btn" @click="resetFilter"><i class="fa-solid fa-rotate-left"></i> 重置</button>
    </div>
  </section>

  <div class="data-card map-card">
    <div class="toolbar map-toolbar">
      <button class="btn btn-primary" @click="toggleExceedOnly">
        <i class="fa-solid fa-triangle-exclamation"></i>
        {{ exceedOnly ? "显示全部站点" : "仅看超标站点" }}
      </button>
      <button class="btn" @click="refreshMarkers"><i class="fa-solid fa-arrows-rotate"></i> 刷新标注</button>
      <span class="map-toolbar-info">
        站点 {{ filteredSites.length }} 个，超标 {{ exceedCount }} 个，当前第 {{ currentPage }} / {{ totalPages }} 页
      </span>
    </div>

    <div class="map-legend">
      <span><i class="legend-dot normal"></i> 正常站点</span>
      <span><i class="legend-dot exceed"></i> 超标站点</span>
      <span><i class="legend-ring"></i> 超标圈层</span>
      <span v-if="tokenTip" class="token-tip">{{ tokenTip }}</span>
    </div>

    <div class="map-wrapper">
      <div ref="mapRef" class="leaflet-map"></div>
    </div>

    <footer class="pagination">
      <span style="margin-right: auto; font-size: 13px; color: var(--text-secondary)">
        当前页标注 {{ pagedSites.length }} / {{ filteredSites.length }}
      </span>
      <button class="btn" :disabled="currentPage <= 1" @click="prevPage">上一页</button>
      <button class="btn btn-primary">{{ currentPage }}</button>
      <button class="btn" :disabled="currentPage >= totalPages" @click="nextPage">下一页</button>
    </footer>
  </div>
</template>

<script setup>
import * as echarts from "echarts";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";

defineProps({
  actionIcon: {
    type: Function,
    required: false,
    default: null,
  },
  tagClass: {
    type: Function,
    required: false,
    default: null,
  },
});

const TDT_TOKEN = "YOUR_TDT_TOKEN";
const mapRef = ref(null);
const keyword = ref("");
const statusFilter = ref("全部");
const exceedOnly = ref(false);
const currentPage = ref(1);
const pageSize = 8;

const allSites = ref([
  {
    id: 1,
    code: "A01",
    name: "河流断面-A01",
    river: "永定河",
    area: "朝阳区",
    lat: 39.9204,
    lng: 116.4321,
    status: "超标",
    cod: 18.9,
    nh3n: 0.58,
    tp: 0.26,
    reportNo: "DAY-20260601-001",
    reportDate: "2026-06-01",
    trend: [14.2, 14.8, 15.9, 16.4, 17.1, 18.2, 18.9],
  },
  {
    id: 2,
    code: "A03",
    name: "河流断面-A03",
    river: "潮白河",
    area: "通州区",
    lat: 39.9021,
    lng: 116.5622,
    status: "正常",
    cod: 12.6,
    nh3n: 0.33,
    tp: 0.13,
    reportNo: "DAY-20260601-002",
    reportDate: "2026-06-01",
    trend: [12.1, 12.3, 12.5, 12.4, 12.7, 12.6, 12.6],
  },
  {
    id: 3,
    code: "A07",
    name: "河流断面-A07",
    river: "温榆河",
    area: "顺义区",
    lat: 40.1354,
    lng: 116.6889,
    status: "超标",
    cod: 17.4,
    nh3n: 0.46,
    tp: 0.21,
    reportNo: "DAY-20260601-003",
    reportDate: "2026-06-01",
    trend: [13.8, 14.1, 15.2, 15.7, 16.6, 17.1, 17.4],
  },
  {
    id: 4,
    code: "R09",
    name: "水库断面-R09",
    river: "密云水库",
    area: "密云区",
    lat: 40.4892,
    lng: 116.9344,
    status: "正常",
    cod: 10.2,
    nh3n: 0.25,
    tp: 0.09,
    reportNo: "DAY-20260601-004",
    reportDate: "2026-06-01",
    trend: [10.6, 10.4, 10.3, 10.2, 10.4, 10.3, 10.2],
  },
  {
    id: 5,
    code: "R12",
    name: "水库断面-R12",
    river: "怀柔水库",
    area: "怀柔区",
    lat: 40.362,
    lng: 116.6788,
    status: "正常",
    cod: 11.1,
    nh3n: 0.29,
    tp: 0.11,
    reportNo: "DAY-20260601-005",
    reportDate: "2026-06-01",
    trend: [10.9, 11.0, 11.1, 11.0, 11.2, 11.0, 11.1],
  },
  {
    id: 6,
    code: "D12",
    name: "水源地断面-D12",
    river: "官厅水库",
    area: "延庆区",
    lat: 40.4501,
    lng: 115.8055,
    status: "超标",
    cod: 16.2,
    nh3n: 0.51,
    tp: 0.2,
    reportNo: "DAY-20260601-006",
    reportDate: "2026-06-01",
    trend: [13.1, 13.9, 14.4, 15.1, 15.7, 16.0, 16.2],
  },
  {
    id: 7,
    code: "D18",
    name: "水源地断面-D18",
    river: "白河",
    area: "昌平区",
    lat: 40.2346,
    lng: 116.2398,
    status: "正常",
    cod: 11.5,
    nh3n: 0.31,
    tp: 0.12,
    reportNo: "DAY-20260601-007",
    reportDate: "2026-06-01",
    trend: [11.1, 11.2, 11.3, 11.4, 11.6, 11.5, 11.5],
  },
  {
    id: 8,
    code: "A10",
    name: "河流断面-A10",
    river: "凉水河",
    area: "大兴区",
    lat: 39.6999,
    lng: 116.4577,
    status: "超标",
    cod: 19.6,
    nh3n: 0.62,
    tp: 0.28,
    reportNo: "DAY-20260601-008",
    reportDate: "2026-06-01",
    trend: [14.9, 15.8, 16.2, 17.3, 18.6, 19.1, 19.6],
  },
  {
    id: 9,
    code: "A12",
    name: "河流断面-A12",
    river: "北运河",
    area: "通州区",
    lat: 39.9144,
    lng: 116.7376,
    status: "正常",
    cod: 13.1,
    nh3n: 0.35,
    tp: 0.15,
    reportNo: "DAY-20260601-009",
    reportDate: "2026-06-01",
    trend: [12.8, 12.9, 13.0, 13.0, 13.2, 13.1, 13.1],
  },
  {
    id: 10,
    code: "R16",
    name: "水库断面-R16",
    river: "十三陵水库",
    area: "昌平区",
    lat: 40.2509,
    lng: 116.2286,
    status: "正常",
    cod: 10.8,
    nh3n: 0.27,
    tp: 0.1,
    reportNo: "DAY-20260601-010",
    reportDate: "2026-06-01",
    trend: [10.9, 10.8, 10.9, 10.7, 10.8, 10.8, 10.8],
  },
  {
    id: 11,
    code: "D20",
    name: "水源地断面-D20",
    river: "潮河",
    area: "密云区",
    lat: 40.5112,
    lng: 116.8123,
    status: "正常",
    cod: 11.2,
    nh3n: 0.29,
    tp: 0.1,
    reportNo: "DAY-20260601-011",
    reportDate: "2026-06-01",
    trend: [11.0, 11.1, 11.1, 11.2, 11.3, 11.2, 11.2],
  },
  {
    id: 12,
    code: "A15",
    name: "河流断面-A15",
    river: "小清河",
    area: "房山区",
    lat: 39.7398,
    lng: 116.1332,
    status: "超标",
    cod: 16.8,
    nh3n: 0.49,
    tp: 0.23,
    reportNo: "DAY-20260601-012",
    reportDate: "2026-06-01",
    trend: [13.7, 14.0, 14.9, 15.3, 16.0, 16.4, 16.8],
  },
  {
    id: 13,
    code: "A18",
    name: "河流断面-A18",
    river: "拒马河",
    area: "房山区",
    lat: 39.6402,
    lng: 115.9544,
    status: "正常",
    cod: 12.9,
    nh3n: 0.34,
    tp: 0.14,
    reportNo: "DAY-20260601-013",
    reportDate: "2026-06-01",
    trend: [12.6, 12.7, 12.8, 12.9, 13.0, 12.9, 12.9],
  },
  {
    id: 14,
    code: "R20",
    name: "水库断面-R20",
    river: "雁栖湖",
    area: "怀柔区",
    lat: 40.4098,
    lng: 116.6664,
    status: "正常",
    cod: 10.6,
    nh3n: 0.26,
    tp: 0.09,
    reportNo: "DAY-20260601-014",
    reportDate: "2026-06-01",
    trend: [10.8, 10.7, 10.6, 10.6, 10.7, 10.6, 10.6],
  },
  {
    id: 15,
    code: "D24",
    name: "水源地断面-D24",
    river: "永定河引水渠",
    area: "门头沟区",
    lat: 39.9964,
    lng: 116.0901,
    status: "超标",
    cod: 17.9,
    nh3n: 0.55,
    tp: 0.24,
    reportNo: "DAY-20260601-015",
    reportDate: "2026-06-01",
    trend: [14.1, 14.8, 15.2, 16.1, 16.9, 17.4, 17.9],
  },
  {
    id: 16,
    code: "A21",
    name: "河流断面-A21",
    river: "清河",
    area: "海淀区",
    lat: 39.9959,
    lng: 116.3267,
    status: "正常",
    cod: 12.3,
    nh3n: 0.32,
    tp: 0.13,
    reportNo: "DAY-20260601-016",
    reportDate: "2026-06-01",
    trend: [12.0, 12.1, 12.2, 12.4, 12.5, 12.3, 12.3],
  },
]);

let mapInstance;
let markerLayer;
let exceedLayer;
let popupChartMap = new Map();

const hasTdtToken = computed(() => TDT_TOKEN && TDT_TOKEN !== "YOUR_TDT_TOKEN");
const tokenTip = computed(() => (hasTdtToken.value ? "" : "未配置天地图Token，当前显示 OSM 底图示例。"));

const exceedCount = computed(() => allSites.value.filter((site) => site.status === "超标").length);

const filteredSites = computed(() => {
  const keywordValue = keyword.value.trim().toLowerCase();
  return allSites.value.filter((site) => {
    const hitKeyword =
      !keywordValue ||
      site.name.toLowerCase().includes(keywordValue) ||
      site.code.toLowerCase().includes(keywordValue) ||
      site.river.toLowerCase().includes(keywordValue);
    const hitStatus = statusFilter.value === "全部" || site.status === statusFilter.value;
    const hitExceed = !exceedOnly.value || site.status === "超标";
    return hitKeyword && hitStatus && hitExceed;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredSites.value.length / pageSize)));

const pagedSites = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredSites.value.slice(start, start + pageSize);
});

const normalizeCurrentPage = () => {
  if (currentPage.value > totalPages.value) {
    currentPage.value = totalPages.value;
  }
  if (currentPage.value < 1) {
    currentPage.value = 1;
  }
};

const createTdtLayer = (layerName) =>
  L.tileLayer(
    `https://t{s}.tianditu.gov.cn/${layerName}_w/wmts?service=wmts&request=GetTile&version=1.0.0&layer=${layerName}&style=default&tilematrixset=w&format=tiles&tilematrix={z}&tilerow={y}&tilecol={x}&tk=${TDT_TOKEN}`,
    {
      subdomains: ["0", "1", "2", "3", "4", "5", "6", "7"],
      maxZoom: 18,
      minZoom: 3,
    }
  );

const buildPopupHtml = (site) => `
  <div class="site-popup">
    <div class="site-popup-title">${site.name}（${site.status}）</div>
    <div class="site-popup-grid">
      <div><span>站点编码：</span>${site.code}</div>
      <div><span>所属流域：</span>${site.river}</div>
      <div><span>行政区划：</span>${site.area}</div>
      <div><span>最新COD：</span>${site.cod} mg/L</div>
      <div><span>氨氮：</span>${site.nh3n} mg/L</div>
      <div><span>总磷：</span>${site.tp} mg/L</div>
    </div>
    <div id="site-trend-${site.id}" class="site-popup-chart"></div>
    <div class="site-popup-report">
      <div><span>报表编号：</span>${site.reportNo}</div>
      <div><span>报表日期：</span>${site.reportDate}</div>
      <div><span>说明：</span>${site.status === "超标" ? "建议立即安排复测与溯源分析" : "站点运行正常"}</div>
    </div>
  </div>
`;

const buildTrendOption = (site) => ({
  tooltip: { trigger: "axis" },
  grid: { left: 36, right: 14, top: 22, bottom: 24 },
  xAxis: { type: "category", data: ["T-6", "T-5", "T-4", "T-3", "T-2", "T-1", "当前"] },
  yAxis: { type: "value", name: "COD" },
  series: [
    {
      type: "line",
      smooth: true,
      data: site.trend,
      areaStyle: {},
      itemStyle: { color: site.status === "超标" ? "#f53f3f" : "#0052d9" },
      lineStyle: { color: site.status === "超标" ? "#f53f3f" : "#0052d9" },
      markLine: {
        symbol: "none",
        lineStyle: { type: "dashed", color: "#ff7d00" },
        data: [{ yAxis: 15.0, name: "超标阈值" }],
      },
    },
  ],
});

const disposePopupChart = (siteId) => {
  const chart = popupChartMap.get(siteId);
  if (chart) {
    chart.dispose();
    popupChartMap.delete(siteId);
  }
};

const disposeAllPopupCharts = () => {
  popupChartMap.forEach((chart) => chart.dispose());
  popupChartMap = new Map();
};

const renderPopupChart = (site) => {
  const chartContainer = document.getElementById(`site-trend-${site.id}`);
  if (!chartContainer) {
    return;
  }
  disposePopupChart(site.id);
  const chart = echarts.init(chartContainer);
  chart.setOption(buildTrendOption(site));
  popupChartMap.set(site.id, chart);
};

const createSiteIcon = (site) =>
  L.divIcon({
    className: "site-pin-wrap",
    html: `<div class="site-pin ${site.status === "超标" ? "exceed" : "normal"}"></div><span class="site-code">${site.code}</span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

const renderMarkers = () => {
  if (!mapInstance || !markerLayer || !exceedLayer) {
    return;
  }

  markerLayer.clearLayers();
  exceedLayer.clearLayers();
  disposeAllPopupCharts();

  pagedSites.value.forEach((site) => {
    const marker = L.marker([site.lat, site.lng], { icon: createSiteIcon(site) });
    marker.bindPopup(buildPopupHtml(site), { maxWidth: 430 });
    marker.on("popupopen", () => {
      nextTick(() => renderPopupChart(site));
    });
    marker.on("popupclose", () => {
      disposePopupChart(site.id);
    });
    markerLayer.addLayer(marker);

    if (site.status === "超标") {
      L.circle([site.lat, site.lng], {
        radius: 1200,
        color: "#f53f3f",
        fillColor: "#f53f3f",
        fillOpacity: 0.12,
        weight: 1,
      }).addTo(exceedLayer);
    }
  });
};

const refreshMarkers = () => {
  normalizeCurrentPage();
  renderMarkers();
};

const applyFilter = () => {
  currentPage.value = 1;
  renderMarkers();
};

const resetFilter = () => {
  keyword.value = "";
  statusFilter.value = "全部";
  exceedOnly.value = false;
  currentPage.value = 1;
  renderMarkers();
};

const toggleExceedOnly = () => {
  exceedOnly.value = !exceedOnly.value;
  currentPage.value = 1;
  renderMarkers();
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value -= 1;
    renderMarkers();
  }
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value += 1;
    renderMarkers();
  }
};

const initMap = () => {
  if (!mapRef.value || mapInstance) {
    return;
  }

  mapInstance = L.map(mapRef.value, {
    center: [39.92, 116.45],
    zoom: 9,
    attributionControl: false,
  });

  const imageryLayer = hasTdtToken.value
    ? L.layerGroup([createTdtLayer("img"), createTdtLayer("cia")]).addTo(mapInstance)
    : L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        minZoom: 3,
      }).addTo(mapInstance);

  const vectorLayer = hasTdtToken.value
    ? L.layerGroup([createTdtLayer("vec"), createTdtLayer("cva")])
    : L.tileLayer("https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", {
        maxZoom: 19,
        minZoom: 3,
      });

  markerLayer = L.layerGroup().addTo(mapInstance);
  exceedLayer = L.layerGroup().addTo(mapInstance);

  L.control
    .layers(
      {
        "天地图影像": imageryLayer,
        "天地图矢量": vectorLayer,
      },
      {
        "站点标注": markerLayer,
        "超标圈层": exceedLayer,
      },
      { position: "topright" }
    )
    .addTo(mapInstance);
};

const handleResize = () => {
  if (mapInstance) {
    mapInstance.invalidateSize();
  }
  popupChartMap.forEach((chart) => chart.resize());
};

onMounted(() => {
  initMap();
  renderMarkers();
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  disposeAllPopupCharts();
  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
  }
});
</script>

<style scoped>
.map-card {
  min-height: 640px;
}

.map-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.map-toolbar-info {
  margin-left: auto;
  font-size: 13px;
  color: var(--text-secondary);
}

.map-legend {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 24px;
  border-bottom: 1px solid var(--border);
  background: #fff;
  font-size: 12px;
  color: var(--text-secondary);
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  margin-right: 6px;
}

.legend-dot.normal {
  background: #0052d9;
}

.legend-dot.exceed {
  background: #f53f3f;
}

.legend-ring {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1px solid #f53f3f;
  background: rgba(245, 63, 63, 0.2);
  display: inline-block;
  margin-right: 6px;
}

.token-tip {
  margin-left: auto;
  color: #ff7d00;
}

.map-wrapper {
  flex: 1;
  min-height: 500px;
  position: relative;
  background: #f5f7fa;
}

.leaflet-map {
  width: 100%;
  height: 100%;
  min-height: 500px;
}

:deep(.site-pin-wrap) {
  position: relative;
}

:deep(.site-pin) {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15);
}

:deep(.site-pin.normal) {
  background: #0052d9;
}

:deep(.site-pin.exceed) {
  background: #f53f3f;
}

:deep(.site-code) {
  position: absolute;
  top: -20px;
  left: -6px;
  background: rgba(29, 33, 41, 0.9);
  color: #fff;
  padding: 2px 5px;
  font-size: 10px;
}

:deep(.leaflet-popup-content) {
  margin: 10px;
  width: 390px !important;
}

:deep(.site-popup-title) {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 8px;
}

:deep(.site-popup-grid) {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  font-size: 12px;
  color: #4e5969;
}

:deep(.site-popup-grid span),
:deep(.site-popup-report span) {
  color: #86909c;
}

:deep(.site-popup-chart) {
  width: 100%;
  height: 180px;
  margin: 8px 0;
}

:deep(.site-popup-report) {
  font-size: 12px;
  color: #4e5969;
  line-height: 1.6;
}

@media (max-width: 960px) {
  .map-toolbar {
    flex-wrap: wrap;
  }

  .map-toolbar-info {
    width: 100%;
    margin-left: 0;
  }

  .map-legend {
    flex-wrap: wrap;
  }
}
</style>
