<template>
  <div class="dashboard">
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">Overview</div>
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">
          Welcome back, Admin. Here's what's happening today.
        </p>
      </div>
      <div class="header-actions">
        <button class="btn-ghost" @click="handleExport">
          <i class="bi bi-download"></i> Export
        </button>
        <button class="btn-brand" @click="$router.push('/Categories')">
          <i class="bi bi-plus-lg"></i> Quick Add
        </button>
      </div>
    </div>

    <!-- Stats Row -->
    <div class="stats-grid">
      <div
        class="stat-card stat-card-animated"
        v-for="(stat, idx) in stats"
        :key="stat.label"
        :style="{ animationDelay: idx * 0.1 + 's' }"
      >
        <div
          class="stat-icon"
          :style="{ background: stat.iconBg, color: stat.iconColor }"
        >
          <i :class="stat.icon"></i>
        </div>
        <div class="stat-value">{{ stat.value }}</div>
        <div class="stat-label">{{ stat.label }}</div>
        <span
          class="stat-badge"
          :style="{ background: stat.changeBg, color: stat.changeColor }"
        >
          <i :class="stat.changeIcon"></i> {{ stat.change }}
        </span>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions pcard">
      <div class="pcard-header">
        <h5>Quick Actions</h5>
      </div>
      <div class="pcard-body">
        <div class="quick-actions-grid">
          <router-link to="/availability" class="qa-btn qa-zone">
            <div class="qa-icon">
              <i class="bi bi-map-fill"></i>
            </div>
            <div class="qa-info">
              <span class="qa-title">Add Zone</span>
              <span class="qa-desc">Create delivery area</span>
            </div>
            <i class="bi bi-chevron-right qa-arrow"></i>
          </router-link>
          <router-link to="/Categories" class="qa-btn qa-cat">
            <div class="qa-icon">
              <i class="bi bi-tags-fill"></i>
            </div>
            <div class="qa-info">
              <span class="qa-title">Add Category</span>
              <span class="qa-desc">Organize food items</span>
            </div>
            <i class="bi bi-chevron-right qa-arrow"></i>
          </router-link>
          <router-link to="/Activate" class="qa-btn qa-chief">
            <div class="qa-icon">
              <i class="bi bi-person-check-fill"></i>
            </div>
            <div class="qa-info">
              <span class="qa-title">Review Chiefs</span>
              <span class="qa-desc">Approve registrations</span>
            </div>
            <i class="bi bi-chevron-right qa-arrow"></i>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Content Row -->
    <div class="dash-grid">
      <!-- Recent Activity -->
      <div class="pcard dash-activity">
        <div class="pcard-header">
          <h5>Recent Activity</h5>
          <button
            class="btn-ghost"
            style="padding: 6px 12px; font-size: 0.8rem"
          >
            View All
          </button>
        </div>
        <div class="pcard-body no-pad">
          <div class="activity-item" v-for="item in activity" :key="item.id">
            <div class="activity-dot" :style="{ background: item.color }"></div>
            <div class="activity-content">
              <span class="activity-text">{{ item.text }}</span>
              <span class="activity-time">{{ item.time }}</span>
            </div>
          </div>
          <div
            v-if="!activity.length"
            class="empty-state"
            style="padding: 40px 24px"
          >
            <div class="empty-state-icon"><i class="bi bi-activity"></i></div>
            <h6>No recent activity</h6>
            <p>Activity will appear here as you make changes.</p>
          </div>
        </div>
      </div>

      <!-- Quick Stats Column -->
      <div class="dash-right-col">
        <!-- Zone Overview -->
        <div class="pcard">
          <div class="pcard-header">
            <h5>Zone Overview</h5>
            <router-link to="/availability" class="link-brand"
              >Manage â†’</router-link
            >
          </div>
          <div class="pcard-body">
            <div class="zone-bar-list" v-if="zones.length">
              <div
                class="zone-bar-item"
                v-for="z in zones.slice(0, 4)"
                :key="z.id || z.name"
              >
                <div class="zone-bar-info">
                  <span class="zone-name">{{ z.name }}</span>
                  <span class="zone-city"
                    >{{ z.city }}, {{ z.governorate }}</span
                  >
                </div>
                <span class="badge-pill badge-active">Active</span>
              </div>
            </div>
            <div v-else class="mini-empty">
              <div v-if="zonesLoading" class="skeleton-rows">
                <div
                  class="skeleton"
                  style="height: 14px; margin-bottom: 10px; width: 80%"
                ></div>
                <div
                  class="skeleton"
                  style="height: 14px; margin-bottom: 10px; width: 60%"
                ></div>
                <div class="skeleton" style="height: 14px; width: 70%"></div>
              </div>
              <div v-else>
                <i
                  class="bi bi-map"
                  style="font-size: 1.5rem; color: var(--brand); opacity: 0.4"
                ></i>
                <p
                  style="
                    font-size: 0.8rem;
                    color: var(--text-muted);
                    margin-top: 8px;
                  "
                >
                  No zones yet.
                  <router-link to="/availability">Add one â†’</router-link>
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Category Overview -->
        <div class="pcard">
          <div class="pcard-header">
            <h5>Categories</h5>
            <router-link to="/Categories" class="link-brand"
              >Manage â†’</router-link
            >
          </div>
          <div class="pcard-body">
            <div class="cat-pill-grid" v-if="categories.length">
              <span
                class="cat-pill"
                v-for="c in categories.slice(0, 8)"
                :key="c.id"
                >{{ c.name }}</span
              >
            </div>
            <div v-else class="mini-empty">
              <div v-if="categoriesLoading" class="skeleton-rows">
                <div
                  class="skeleton"
                  style="height: 14px; margin-bottom: 10px; width: 75%"
                ></div>
                <div class="skeleton" style="height: 14px; width: 50%"></div>
              </div>
              <div v-else>
                <i
                  class="bi bi-tags"
                  style="font-size: 1.5rem; color: var(--brand); opacity: 0.4"
                ></i>
                <p
                  style="
                    font-size: 0.8rem;
                    color: var(--text-muted);
                    margin-top: 8px;
                  "
                >
                  No categories.
                  <router-link to="/Categories">Add one â†’</router-link>
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Chiefs Pending -->
        <div class="pcard pending-card">
          <div class="pcard-header">
            <h5>Pending Approvals</h5>
            <router-link to="/Activate" class="link-brand"
              >View All â†’</router-link
            >
          </div>
          <div class="pcard-body" style="padding-top: 12px">
            <div class="pending-count">
              <span class="pending-num">{{ pendingCount }}</span>
              <span class="pending-label"
                >Chief{{ pendingCount !== 1 ? "s" : "" }} awaiting
                approval</span
              >
            </div>
            <router-link
              to="/Activate"
              class="btn-brand"
              style="
                width: 100%;
                justify-content: center;
                margin-top: 14px;
                display: flex;
              "
            >
              <i class="bi bi-person-check-fill"></i> Review Now
            </router-link>
          </div>
        </div>

        <!-- Analytics Overview -->
        <div class="pcard">
          <div class="pcard-header">
            <h5>Analytics Overview</h5>
            <router-link to="/analytics" class="link-brand"
              >View Full â†’</router-link
            >
          </div>
          <div class="pcard-body" style="padding-top: 12px">
            <div class="analytics-mini-grid">
              <div class="analytics-mini-item">
                <span class="analytics-mini-value">{{
                  analyticsSummary.orders
                }}</span>
                <span class="analytics-mini-label">Orders</span>
              </div>
              <div class="analytics-mini-item">
                <span class="analytics-mini-value"
                  >${{ analyticsSummary.revenue }}</span
                >
                <span class="analytics-mini-label">Revenue</span>
              </div>
              <div class="analytics-mini-item">
                <span class="analytics-mini-value">{{
                  analyticsSummary.chiefs
                }}</span>
                <span class="analytics-mini-label">Active Chiefs</span>
              </div>
              <div class="analytics-mini-item">
                <span class="analytics-mini-value">{{
                  analyticsSummary.users
                }}</span>
                <span class="analytics-mini-label">Users</span>
              </div>
            </div>
            <router-link
              to="/analytics"
              class="btn-ghost"
              style="
                width: 100%;
                justify-content: center;
                margin-top: 14px;
                display: flex;
              "
            >
              <i class="bi bi-bar-chart-fill"></i> View Full Analytics
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import store from "@/store";

export default {
  name: "HomeView",
  data() {
    return {
      zones: [],
      categories: [],
      zonesLoading: true,
      categoriesLoading: true,
      pendingCount: 2,
      analyticsSummary: {
        orders: "â€”",
        revenue: "â€”",
        chiefs: "â€”",
        users: "â€”",
      },
      stats: [
        {
          label: "Total Zones",
          value: "â€”",
          icon: "bi bi-map-fill",
          iconBg: "rgba(200,120,42,0.12)",
          iconColor: "var(--brand)",
          change: "+2 this week",
          changeBg: "var(--success-bg)",
          changeColor: "var(--success)",
          changeIcon: "bi bi-arrow-up-short",
        },
        {
          label: "Categories",
          value: "â€”",
          icon: "bi bi-tags-fill",
          iconBg: "rgba(37,99,235,0.10)",
          iconColor: "var(--info)",
          change: "Active",
          changeBg: "var(--info-bg)",
          changeColor: "var(--info)",
          changeIcon: "bi bi-check-circle",
        },
        {
          label: "Active Chiefs",
          value: "â€”",
          icon: "bi bi-people-fill",
          iconBg: "rgba(22,163,74,0.10)",
          iconColor: "var(--success)",
          change: "+1 today",
          changeBg: "var(--success-bg)",
          changeColor: "var(--success)",
          changeIcon: "bi bi-arrow-up-short",
        },
        {
          label: "Pending",
          value: "2",
          icon: "bi bi-clock-fill",
          iconBg: "rgba(217,119,6,0.10)",
          iconColor: "var(--warning)",
          change: "Needs action",
          changeBg: "var(--warning-bg)",
          changeColor: "var(--warning)",
          changeIcon: "bi bi-exclamation-circle",
        },
      ],
      activity: [
        {
          id: 1,
          text: 'New chief "Julia C." registered and awaiting approval.',
          time: "2 hours ago",
          color: "var(--warning)",
        },
        {
          id: 2,
          text: 'Availability zone "Nasr City" was updated.',
          time: "5 hours ago",
          color: "var(--brand)",
        },
        {
          id: 3,
          text: 'Category "Desserts" was added.',
          time: "Yesterday",
          color: "var(--info)",
        },
        {
          id: 4,
          text: 'Chief "Gordon R." was approved.',
          time: "2 days ago",
          color: "var(--success)",
        },
        {
          id: 5,
          text: 'Subcategory "Spicy Wings" was added.',
          time: "3 days ago",
          color: "var(--brand)",
        },
      ],
    };
  },
  async mounted() {
    await Promise.all([
      this.loadZones(),
      this.loadCategories(),
      this.loadChiefs(),
      this.loadAnalytics(),
    ]);
  },
  methods: {
    async loadZones() {
      try {
        const res = await axios.get("/api/v1/az/");
        this.zones = res.data;
        this.stats[0].value = String(res.data.length);
      } catch {
        this.stats[0].value = "0";
      } finally {
        this.zonesLoading = false;
      }
    },
    async loadCategories() {
      try {
        const res = await axios.get("/api/v1/categories/");
        this.categories = res.data;
        this.stats[1].value = String(res.data.length);
      } catch {
        this.stats[1].value = "0";
      } finally {
        this.categoriesLoading = false;
      }
    },
    async loadChiefs() {
      try {
        const res = await axios.get("/api/v1/users/");
        const users = Array.isArray(res.data) ? res.data : [];
        const activeCount = users.filter(
          (u) => u.is_active || u.isActive || u.status === "active"
        ).length;
        this.stats[2].value = String(activeCount || users.length);
      } catch {
        this.stats[2].value = "12";
      }
    },
    async loadAnalytics() {
      try {
        const [orderRes, chiefRes, userRes] = await Promise.all([
          axios.get("/api/v2/shop-owner-profile/order/admin/all"),
          axios.get("/api/v2/shop-owner-profile/"),
          axios.get("/api/v1/users/"),
        ]);
        const orderData = orderRes.data;
        const chiefs = Array.isArray(chiefRes.data)
          ? chiefRes.data
          : chiefRes.data.profiles
          ? chiefRes.data.profiles
          : chiefRes.data.chiefs
          ? chiefRes.data.chiefs
          : [];
        const users = Array.isArray(userRes.data) ? userRes.data : [];
        this.analyticsSummary = {
          orders: String(orderData.total || orderData.orders?.length || 0),
          revenue: String(Math.round(orderData.totalRevenue || 0)),
          chiefs: String(chiefs.length),
          users: String(users.length),
        };
      } catch {
        this.analyticsSummary = {
          orders: "0",
          revenue: "0",
          chiefs: "0",
          users: "0",
        };
      }
    },
    handleExport() {
      store.showToast({
        type: "info",
        title: "Export Started",
        message: "Preparing data for download...",
      });
    },
  },
};
</script>

<style scoped>
.dashboard {
  max-width: 1280px;
}

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

/* Stat card entrance animation */
@keyframes statSlideIn {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
.stat-card-animated {
  animation: statSlideIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.stat-card-animated:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-lg);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

@media (max-width: 1100px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 500px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}

/* Quick Actions */
.quick-actions {
  margin-bottom: 24px;
}
.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.qa-btn {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  text-decoration: none;
  color: var(--text-primary);
  transition: all 0.25s ease;
}
.qa-btn:hover {
  border-color: var(--brand);
  background: var(--brand-pale);
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}
.qa-icon {
  width: 42px;
  height: 42px;
  border-radius: var(--r-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}
.qa-zone .qa-icon {
  background: rgba(201, 162, 75, 0.12);
  color: var(--brand);
}
.qa-cat .qa-icon {
  background: rgba(37, 99, 235, 0.1);
  color: var(--info);
}
.qa-chief .qa-icon {
  background: rgba(22, 163, 74, 0.1);
  color: var(--success);
}
.qa-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.qa-title {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--text-primary);
}
.qa-desc {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: 2px;
}
.qa-arrow {
  color: var(--text-muted);
  font-size: 0.85rem;
  flex-shrink: 0;
  transition: transform 0.2s;
}
.qa-btn:hover .qa-arrow {
  color: var(--brand);
  transform: translateX(3px);
}
@media (max-width: 900px) {
  .quick-actions-grid {
    grid-template-columns: 1fr;
  }
}

/* Main grid */
.dash-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 20px;
  align-items: start;
}
@media (max-width: 1050px) {
  .dash-grid {
    grid-template-columns: 1fr;
  }
}

.dash-right-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Activity */
.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 14px 24px;
  border-bottom: 1px solid var(--border);
}
.activity-item:last-child {
  border-bottom: none;
}
.activity-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 5px;
}
.activity-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.activity-text {
  font-size: 0.875rem;
  color: var(--text-primary);
  line-height: 1.4;
}
.activity-time {
  font-size: 0.75rem;
  color: var(--text-muted);
}

/* Zone bars */
.zone-bar-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.zone-bar-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: var(--bg);
  border-radius: var(--r-md);
  border: 1px solid var(--border);
}
.zone-bar-info {
  display: flex;
  flex-direction: column;
}
.zone-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}
.zone-city {
  font-size: 0.75rem;
  color: var(--text-muted);
}

/* Cat pills */
.cat-pill-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.cat-pill {
  background: var(--brand-pale);
  color: var(--brand);
  padding: 5px 13px;
  border-radius: 99px;
  font-size: 0.8rem;
  font-weight: 600;
}

/* Pending */
.pending-card {
  border: 1.5px solid var(--warning-bg);
}
.pending-count {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.pending-num {
  font-family: var(--font-display);
  font-size: 2.5rem;
  color: var(--warning);
  line-height: 1;
}
.pending-label {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

/* Analytics Mini */
.analytics-mini-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.analytics-mini-item {
  text-align: center;
  padding: 12px 8px;
  background: var(--bg);
  border-radius: var(--r-md);
  border: 1px solid var(--border);
}
.analytics-mini-value {
  display: block;
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--brand);
  line-height: 1.2;
}
.analytics-mini-label {
  display: block;
  font-size: 0.7rem;
  color: var(--text-muted);
  margin-top: 4px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

/* Link */
.link-brand {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--brand);
  text-decoration: none;
  transition: opacity 0.2s;
}
.link-brand:hover {
  opacity: 0.7;
}

/* Mini empty */
.mini-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 12px 0;
}
.skeleton-rows {
  width: 100%;
}

/* Header actions */
.header-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}
@media (max-width: 600px) {
  .header-actions {
    display: none;
  }
}
</style>

