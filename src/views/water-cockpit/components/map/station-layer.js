import * as Cesium from "cesium";
import { STATION_TYPE_META } from "./station-data";

const HUBEI_RECTANGLE = Cesium.Rectangle.fromDegrees(108.2, 28.8, 116.4, 33.5);

export function initHubeiView(viewer) {
  viewer.camera.flyTo({
    destination: HUBEI_RECTANGLE,
    duration: 1.8,
  });
}

function getTdtToken() {
  return process.env.VUE_APP_TDT_TOKEN || "";
}

function createTdtImageryProvider(token, layer) {
  return new Cesium.UrlTemplateImageryProvider({
    // 天地图 DataServer 方式通常比 WMTS 参数模式更稳定
    url: `https://t{s}.tianditu.gov.cn/DataServer?T=${layer}_w&x={x}&y={y}&l={z}&tk=${token}`,
    subdomains: ["0", "1", "2", "3", "4", "5", "6", "7"],
    minimumLevel: 1,
    maximumLevel: 18,
    tilingScheme: new Cesium.WebMercatorTilingScheme(),
    credit: "天地图",
  });
}

function createFallbackImageryProvider() {
  return new Cesium.OpenStreetMapImageryProvider({
    url: "https://tile.openstreetmap.org/",
    credit: "OSM Fallback",
  });
}

export function applyTianDiTuSatellite(viewer) {
  const token = getTdtToken();
  if (!token) {
    console.warn("未配置 VUE_APP_TDT_TOKEN，天地图可能无法正常加载。");
  }

  const imageryLayers = viewer.imageryLayers;
  imageryLayers.removeAll();

  if (!token) {
    imageryLayers.addImageryProvider(createFallbackImageryProvider());
    return;
  }

  // 卫星影像底图
  const imgProvider = createTdtImageryProvider(token, "img");
  // 卫星注记
  const ciaProvider = createTdtImageryProvider(token, "cia");

  imgProvider.errorEvent.addEventListener((error) => {
    console.error("天地图影像图层加载失败", error);
  });
  ciaProvider.errorEvent.addEventListener((error) => {
    console.error("天地图注记图层加载失败", error);
  });

  imageryLayers.addImageryProvider(imgProvider);
  imageryLayers.addImageryProvider(ciaProvider);
}

function toCesiumColor(colorText) {
  return Cesium.Color.fromCssColorString(colorText);
}

function createPollutedColorCallback(baseColor) {
  const startTime = Cesium.JulianDate.now();
  return new Cesium.CallbackProperty((time) => {
    const elapsed = Cesium.JulianDate.secondsDifference(time, startTime);
    const alpha = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 4.0));
    return baseColor.withAlpha(alpha);
  }, false);
}

export function createStationLayerManager(viewer, stations) {
  const layerMap = new Map();

  stations.forEach((station) => {
    const meta = STATION_TYPE_META[station.type];
    if (!meta) {
      return;
    }

    const entity = viewer.entities.add({
      id: station.id,
      position: Cesium.Cartesian3.fromDegrees(station.lon, station.lat),
      point: {
        pixelSize: station.polluted ? 15 : 12,
        color: station.polluted
          ? createPollutedColorCallback(Cesium.Color.RED)
          : toCesiumColor(meta.color),
        outlineColor: Cesium.Color.WHITE.withAlpha(0.95),
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
      label: {
        text: station.name,
        font: "13px Microsoft YaHei",
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK.withAlpha(0.7),
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -22),
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString("#091b2f").withAlpha(
          0.6
        ),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    });

    entity.stationData = station;

    if (!layerMap.has(station.type)) {
      layerMap.set(station.type, []);
    }
    layerMap.get(station.type).push(entity);
  });

  return {
    setLayerVisible(type, visible) {
      const entities = layerMap.get(type) || [];
      entities.forEach((entity) => {
        entity.show = visible;
      });
    },
    setStationVisible(id, visible) {
      layerMap.forEach((entities) => {
        entities.forEach((entity) => {
          if (entity.id === id) {
            entity.show = visible;
          }
        });
      });
    },
    focusStation(id) {
      let target = null;
      layerMap.forEach((entities) => {
        entities.forEach((entity) => {
          if (entity.id === id) {
            entity.show = true;
            target = entity;
          }
        });
      });
      if (target) {
        viewer.flyTo(target, { duration: 1.2 });
      }
      return target ? target.stationData : null;
    },
    destroy() {
      layerMap.forEach((entities) => {
        entities.forEach((entity) => viewer.entities.remove(entity));
      });
      layerMap.clear();
    },
  };
}

export function createStationHoverHandler(viewer, onHover) {
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

  handler.setInputAction((movement) => {
    const picked = viewer.scene.pick(movement.endPosition);
    const entity = picked && picked.id;
    const station = entity && entity.stationData;

    if (station) {
      onHover({
        show: true,
        x: movement.endPosition.x + 12,
        y: movement.endPosition.y + 12,
        station,
      });
      return;
    }

    onHover({
      show: false,
      x: 0,
      y: 0,
      station: null,
    });
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

  return () => {
    handler.destroy();
  };
}
