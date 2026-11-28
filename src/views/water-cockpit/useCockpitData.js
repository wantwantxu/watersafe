import { computed } from "vue";
import {
  MOCK_STATIONS,
  STATION_TYPE_META,
} from "./components/map/station-data";

const CATEGORY_COLORS = {
  Ⅰ类: "#62ff9f",
  Ⅱ类: "#34dcff",
  Ⅲ类: "#39a0ff",
  Ⅳ类: "#f6d44b",
  Ⅴ类: "#ff9f43",
  劣Ⅴ类: "#ff6464",
};

export function useCockpitData(reviewRecords) {
  const stations = computed(() =>
    MOCK_STATIONS.map((station) => {
      const review = reviewRecords[station.id];
      return review ? { ...station, reviewStatus: "已审核", demoReview: review } : station;
    })
  );

  const totalCount = computed(() => stations.value.length);
  const pendingStations = computed(() =>
    stations.value.filter((station) => station.reviewStatus === "待复核")
  );
  const exceededStations = computed(() =>
    stations.value.filter((station) => station.polluted)
  );
  const exceededFactorCount = computed(() =>
    stations.value.reduce(
      (total, station) =>
        total + station.factors.filter((factor) => factor.exceeded).length,
      0
    )
  );
  const reviewedCount = computed(() => totalCount.value - pendingStations.value.length);

  const typeStats = computed(() =>
    Object.entries(STATION_TYPE_META).map(([key, meta]) => ({
      key,
      label: meta.label,
      color: meta.color,
      value: stations.value.filter((station) => station.type === key).length,
    }))
  );

  const categoryStats = computed(() =>
    Object.keys(CATEGORY_COLORS).map((label) => ({
      label,
      color: CATEGORY_COLORS[label],
      value: stations.value.filter((station) => station.waterQualityType === label).length,
    }))
  );

  const factorStats = computed(() => {
    const names = [...new Set(stations.value.flatMap((station) => station.factors.map((factor) => factor.name)))];
    return names.map((name) => {
      const factors = stations.value.flatMap((station) =>
        station.factors.filter((factor) => factor.name === name)
      );
      const exceeded = factors.filter((factor) => factor.exceeded).length;
      return {
        name,
        unit: factors[0]?.unit || "",
        exceeded,
        total: factors.length,
        rate: factors.length ? Math.round((exceeded / factors.length) * 100) : 0,
      };
    });
  });

  return {
    stations,
    totalCount,
    pendingStations,
    exceededStations,
    exceededFactorCount,
    reviewedCount,
    typeStats,
    categoryStats,
    factorStats,
  };
}
