<template>
  <div class="admin-page">
    <header class="header">
      <div class="logo">
        <i class="fa-solid fa-microchip"></i>
        水质自动监测与统计分析系统
      </div>
      <div class="header-actions">
        <div class="action-item"><i class="fa-regular fa-envelope"></i> 站内信 (3)</div>
        <div class="action-item user-profile">
          <img src="https://api.dicebear.com/7.x/identicon/svg?seed=admin" alt="avatar" />
          <span>系统管理员</span>
          <i class="fa-solid fa-caret-down" style="font-size: 12px; margin-left: 4px"></i>
        </div>
        <div class="action-item logout"><i class="fa-solid fa-arrow-right-from-bracket"></i> 注销</div>
      </div>
    </header>

    <div class="main-wrapper">
      <aside class="sidebar">
        <div v-for="menu in menus" :key="menu.title">
          <div class="menu-item" :class="{ active: isMenuActive(menu) }" @click="toggleMenu(menu)">
            <span>
              <i class="fa-solid" :class="menu.icon" style="width: 20px; margin-right: 8px; text-align: center"></i>
              {{ menu.title }}
            </span>
            <i
              class="fa-solid fa-angle-down"
              :style="{
                fontSize: '12px',
                color: 'var(--text-placeholder)',
                transform: menu.open ? 'rotate(0deg)' : 'rotate(-90deg)',
                transition: 'transform 0.2s',
              }"
            ></i>
          </div>
          <div class="submenu" :class="{ show: menu.open }">
            <a
              v-for="child in menu.children"
              :key="child.pageKey"
              href="#"
              :class="{ active: child.pageKey === activePageKey }"
              @click.prevent="activatePage(menu, child)"
            >
              {{ child.title }}
            </a>
          </div>
        </div>
      </aside>

      <div class="content-container">
        <nav class="breadcrumb">
          首页 <span>/</span> {{ currentMenuTitle }} <span>/</span> <b>{{ currentPage.title }}</b>
        </nav>

        <div class="content-body">
          <component :is="currentModule.list" :action-icon="actionIcon" :tag-class="tagClass" @action-click="onActionClick" />
        </div>
      </div>
    </div>
    <component :is="currentModule.form" :show="showModal" @close="closeModal" />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { moduleConfigs } from "./modules/module-configs";
import { moduleViews } from "./modules";

const router = useRouter();
const showModal = ref(false);
const activePageKey = ref("section-list");

const menus = ref([
  {
    title: "监测驾驶舱",
    icon: "fa-gauge-high",
    open: true,
    children: [
      { title: "水质监测驾驶舱", pageKey: "cockpit", path: "/water-cockpit" },
    ],
  },
  {
    title: "基础信息管理",
    icon: "fa-database",
    open: true,
    children: [
      { title: "断面信息维护", pageKey: "section-list" },
      { title: "监测因子维护", pageKey: "factor-list" },
    ],
  },
  {
    title: "监测数据管理",
    icon: "fa-wave-square",
    open: false,
    children: [
      { title: "水质实时数据", pageKey: "monitor-data" },
      { title: "人工采样导入", pageKey: "manual-sample" },
      { title: "评价结果管理", pageKey: "quality-eval" },
      { title: "污染因子统计", pageKey: "pollution-analysis" },
      { title: "站点地图", pageKey: "site-map" },
    ],
  },
  {
    title: "统计分析",
    icon: "fa-chart-line",
    open: false,
    children: [
      { title: "综合统计分析", pageKey: "statistics" },
      { title: "日报", pageKey: "report-day" },
      { title: "月报", pageKey: "report-month" },
      { title: "年报", pageKey: "report-year" },
    ],
  },
  {
    title: "核查管理",
    icon: "fa-vial",
    open: false,
    children: [
      { title: "标样核查记录", pageKey: "standard-check" },
      { title: "零点核查记录", pageKey: "zero-check" },
      { title: "跨度核查记录", pageKey: "span-check" },
      { title: "加标回收记录", pageKey: "recovery-check" },
    ],
  },
  {
    title: "系统设置",
    icon: "fa-gears",
    open: false,
    children: [
      { title: "用户管理", pageKey: "sys-user" },
      { title: "角色管理", pageKey: "sys-role" },
      { title: "部门管理", pageKey: "sys-dept" },
      { title: "单位管理", pageKey: "sys-unit" },
      { title: "行政区划管理", pageKey: "sys-region" },
      { title: "菜单管理", pageKey: "sys-menu" },
    ],
  },
]);

const currentPage = computed(() => moduleConfigs[activePageKey.value] || moduleConfigs["section-list"]);
const currentModule = computed(() => moduleViews[activePageKey.value] || moduleViews["section-list"]);

const currentMenuTitle = computed(() => {
  const found = menus.value.find((menu) => menu.children.some((child) => child.pageKey === activePageKey.value));
  return found ? found.title : "基础信息管理";
});

const toggleMenu = (menu) => {
  menu.open = !menu.open;
};

const activatePage = (menu, child) => {
  menu.open = true;
  if (child.path) {
    router.push(child.path);
    return;
  }
  activePageKey.value = child.pageKey;
};

const isMenuActive = (menu) => menu.children.some((child) => child.pageKey === activePageKey.value);

const onActionClick = (action) => {
  if (action.includes("新增") || action.includes("导入") || action.includes("生成") || action.includes("配置")) {
    showModal.value = true;
  }
};

const closeModal = () => {
  showModal.value = false;
};

const actionIcon = (action) => {
  if (action.includes("新增") || action.includes("新建")) return "fa-plus";
  if (action.includes("导出")) return "fa-file-export";
  if (action.includes("导入")) return "fa-file-arrow-up";
  if (action.includes("模板")) return "fa-download";
  if (action.includes("图")) return "fa-chart-column";
  if (action.includes("统计")) return "fa-square-poll-vertical";
  if (action.includes("发送")) return "fa-paper-plane";
  if (action.includes("生成")) return "fa-gears";
  return "fa-sliders";
};

const tagClass = (value) => {
  if (!value) return "";
  if (String(value).includes("不合格") || String(value).includes("失败") || String(value).includes("告警") || String(value).includes("停用") || String(value).includes("禁用") || String(value).includes("劣")) {
    return "tag-danger";
  }
  if (String(value).includes("+")) {
    return "tag-up";
  }
  if (String(value).includes("-")) {
    return "tag-down";
  }
  return "";
};
</script>

<style>
:root {
  --primary: #0052d9;
  --primary-hover: #0045b8;
  --border: #eaedf1;
  --bg-layout: #f4f5f7;
  --bg-card: #ffffff;
  --text-main: #1d2129;
  --text-secondary: #4e5969;
  --text-placeholder: #86909c;
  --danger: #f53f3f;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  border-radius: 0 !important;
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-thumb {
  background: #c9cdd4;
}

::-webkit-scrollbar-track {
  background: transparent;
}

.admin-page {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: var(--text-main);
  background: var(--bg-layout);
}

.header {
  width: 100%;
  height: 52px;
  background: var(--primary);
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 1000;
  flex-shrink: 0;
}

.logo {
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  letter-spacing: 1px;
  padding-left: 20px;
}

.header-actions {
  display: flex;
  align-items: stretch;
  height: 100%;
  font-size: 14px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  cursor: pointer;
  transition: background 0.2s;
  color: rgba(255, 255, 255, 0.9);
}

.action-item:hover {
  background: var(--primary-hover);
  color: #fff;
}

.user-profile img {
  width: 26px;
  height: 26px;
  background: transparent;
}

.logout {
  color: #ffcccc;
}

.main-wrapper {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  width: 220px;
  background: #fff;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.02);
  z-index: 10;
}

.menu-item {
  padding: 14px 20px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: 0.2s;
}

.menu-item:hover {
  background: var(--bg-layout);
}

.menu-item.active {
  color: var(--primary);
  background: #e8f3ff;
  font-weight: 600;
}

.submenu {
  background: #fff;
  display: none;
}

.submenu.show {
  display: block;
}

.submenu a {
  display: block;
  padding: 12px 20px 12px 48px;
  font-size: 13px;
  color: var(--text-secondary);
  text-decoration: none;
  transition: 0.2s;
  position: relative;
}

.submenu a:hover {
  color: var(--primary);
  background: #fafbfc;
}

.submenu a.active {
  color: var(--primary);
  background: #f0f6ff;
}

.submenu a.active::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--primary);
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.breadcrumb {
  padding: 16px 24px;
  font-size: 13px;
  color: var(--text-secondary);
}

.breadcrumb span {
  color: var(--text-placeholder);
  margin: 0 8px;
}

.breadcrumb b {
  color: var(--text-main);
  font-weight: 600;
}

.content-body {
  flex: 1;
  padding: 0 24px 24px 24px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  gap: 16px;
}

.search-panel {
  background: #fff;
  padding: 20px 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: center;
}

.search-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.search-item label {
  color: var(--text-secondary);
  white-space: nowrap;
}

.data-card {
  flex: 1;
  background: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.toolbar {
  padding: 16px 24px;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 12px;
}

.summary-strip {
  padding: 12px 24px;
  border-bottom: 1px solid var(--border);
  background: #fff;
  display: grid;
  grid-template-columns: repeat(4, minmax(140px, 1fr));
  gap: 12px;
}

.summary-card {
  border: 1px solid var(--border);
  padding: 10px 12px;
  background: #fafbfc;
}

.summary-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1.2;
}

.summary-label {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 6px;
}

.table-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.table-thead {
  flex-shrink: 0;
  background: #fafbfc;
  border-bottom: 2px solid var(--border);
}

.table-tbody {
  flex: 1;
  overflow-y: auto;
  background: #fff;
}

table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

th,
td {
  padding: 14px 24px;
  text-align: left;
  font-size: 13px;
  border-bottom: 1px solid var(--border);
}

th {
  font-weight: 600;
  color: var(--text-secondary);
}

tr:hover td {
  background: #fafbfc;
}

.pagination {
  height: 56px;
  border-top: 1px solid var(--border);
  padding: 0 24px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.btn {
  height: 34px;
  padding: 0 16px;
  font-size: 13px;
  cursor: pointer;
  border: 1px solid var(--border);
  background: #fff;
  color: var(--text-main);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s;
  font-weight: 500;
}

.btn:hover {
  border-color: #c9cdd4;
  color: var(--primary);
}

.btn-primary {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

.btn-primary:hover {
  background: var(--primary-hover);
  border-color: var(--primary-hover);
  color: #fff;
}

.btn-outline {
  color: var(--primary);
  border-color: var(--primary);
}

.btn-outline:hover {
  background: #f0f6ff;
}

.input-text {
  height: 34px;
  border: 1px solid transparent;
  background: var(--bg-layout);
  padding: 0 12px;
  outline: none;
  width: 200px;
  font-size: 13px;
  color: var(--text-main);
  transition: all 0.2s;
}

.input-text:focus {
  border-color: var(--primary);
  background: #fff;
}

.status-tag {
  padding: 4px 10px;
  font-size: 12px;
  display: inline-block;
  font-weight: 500;
  background: #f0f6ff;
  color: var(--primary);
}

.status-tag.tag-danger {
  background: #fff1f0;
  color: #cf1322;
}

.status-tag.tag-up {
  background: #f6ffed;
  color: #389e0d;
}

.status-tag.tag-down {
  background: #fff1f0;
  color: #cf1322;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(29, 33, 41, 0.6);
  backdrop-filter: blur(2px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-overlay.show {
  opacity: 1;
  visibility: visible;
}

.modal-box {
  background: #fff;
  width: 720px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  transform: translateY(20px);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-overlay.show .modal-box {
  transform: translateY(0);
}

.modal-header {
  padding: 16px 24px;
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fafbfc;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-main);
}

.modal-close {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-placeholder);
  font-size: 18px;
  padding: 4px;
  transition: color 0.2s;
}

.modal-close:hover {
  color: var(--danger);
}

.modal-body {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  background: #fafbfc;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group.full {
  grid-column: span 2;
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-main);
}

.form-label .req {
  color: var(--danger);
  margin-right: 4px;
}

.input-full {
  width: 100%;
}

textarea.input-text {
  height: auto;
  padding: 12px;
  resize: vertical;
  line-height: 1.5;
}

.upload-area {
  border: 1px dashed #c9cdd4;
  background: var(--bg-layout);
  padding: 32px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.upload-area:hover {
  border-color: var(--primary);
  background: #f0f6ff;
}

.upload-area i {
  font-size: 32px;
  color: var(--primary);
  margin-bottom: 4px;
  opacity: 0.8;
}

.upload-area .title {
  font-size: 14px;
  color: var(--text-main);
  font-weight: 500;
}

.upload-area .desc {
  font-size: 12px;
  color: var(--text-placeholder);
}

@media (max-width: 1280px) {
  .summary-strip {
    grid-template-columns: repeat(2, minmax(120px, 1fr));
  }
}

@media (max-width: 960px) {
  .main-wrapper {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    max-height: 220px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full {
    grid-column: span 1;
  }

  .modal-box {
    width: calc(100% - 24px);
  }
}
</style>
