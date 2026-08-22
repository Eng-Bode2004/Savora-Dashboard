<template>
  <div class="analytics-page">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">Insights</div>
        <h1 class="page-title">Analytics</h1>
        <p class="page-subtitle">Platform performance metrics and trends.</p>
      </div>
      <div class="header-actions">
        <select class="filter-select" v-model="period">
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="1y">Last Year</option>
        </select>
        <button class="btn-ghost" @click="exportAnalytics">
          <i class="bi bi-download"></i> Export
        </button>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="stats-grid">
      <div class="stat-card" v-for="k in kpis" :key="k.label">
        <div class="stat-icon" :style="{ background: k.bg, color: k.color }">
          <i :class="k.icon"></i>
        </div>
        <div class="stat-value">{{ k.value }}</div>
        <div class="stat-label">{{ k.label }}</div>
        <span
          class="stat-badge"
          :style="{ background: k.changeBg, color: k.changeColor }"
          ><i :class="k.changeIcon"></i> {{ k.change }}</span
        >
      </div>
    </div>

    <!-- Charts Row 1 -->
    <div class="charts-grid">
      <div class="pcard chart-card">
        <div class="pcard-header"><h5>User Growth</h5></div>
        <div class="pcard-body"><canvas ref="lineChart"></canvas></div>
      </div>
      <div class="pcard chart-card">
        <div class="pcard-header"><h5>Orders by Category</h5></div>
        <div class="pcard-body"><canvas ref="barChart"></canvas></div>
      </div>
    </div>

    <!-- Charts Row 2 -->
    <div class="charts-grid charts-grid-3">
      <div class="pcard chart-card">
        <div class="pcard-header"><h5>Revenue Distribution</h5></div>
        <div class="pcard-body chart-body-sm">
          <canvas ref="pieChart"></canvas>
        </div>
      </div>
      <div class="pcard chart-card" style="grid-column: span 2">
        <div class="pcard-header"><h5>Weekly Activity</h5></div>
        <div class="pcard-body"><canvas ref="areaChart"></canvas></div>
      </div>
    </div>

    <!-- Performance -->
    <div class="pcard">
      <div class="pcard-header"><h5>Performance Metrics</h5></div>
      <div class="pcard-body">
        <div class="perf-grid">
          <div class="perf-item" v-for="m in metrics" :key="m.label">
            <div class="perf-bar-wrap">
              <div
                class="perf-bar"
                :style="{
                  width:
                    Math.min((m.value / statsDenominator) * 100, 100) + '%',
                  background: m.color,
                }"
              ></div>
            </div>
            <div class="perf-info">
              <span class="perf-label">{{ m.label }}</span
              ><span class="perf-val">{{ m.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import store from "@/store";
import { Chart, registerables } from "chart.js";
Chart.register(...registerables);

export default {
  name: "AnalyticsPage",
  data() {
    return {
      store,
      period: "30d",
      charts: [],
      loading: true,
      orders: [],
      users: [],
      chiefs: [],
      kpis: [
        {
          label: "Total Revenue",
          value: "â€”",
          icon: "bi bi-currency-dollar",
          bg: "rgba(200,120,42,0.12)",
          color: "var(--brand)",
          change: "",
          changeBg: "var(--success-bg)",
          changeColor: "var(--success)",
          changeIcon: "bi bi-arrow-up-short",
        },
        {
          label: "Active Users",
          value: "â€”",
          icon: "bi bi-people-fill",
          bg: "rgba(37,99,235,0.10)",
          color: "var(--info)",
          change: "",
          changeBg: "var(--success-bg)",
          changeColor: "var(--success)",
          changeIcon: "bi bi-arrow-up-short",
        },
        {
          label: "Orders",
          value: "â€”",
          icon: "bi bi-bag-fill",
          bg: "rgba(22,163,74,0.10)",
          color: "var(--success)",
          change: "",
          changeBg: "var(--success-bg)",
          changeColor: "var(--success)",
          changeIcon: "bi bi-arrow-up-short",
        },
        {
          label: "Avg Rating",
          value: "â€”",
          icon: "bi bi-star-fill",
          bg: "rgba(217,119,6,0.10)",
          color: "var(--warning)",
          change: "",
          changeBg: "var(--success-bg)",
          changeColor: "var(--success)",
          changeIcon: "bi bi-arrow-up-short",
        },
      ],
      metrics: [
        { label: "Total Chiefs", value: 0, color: "var(--brand)" },
        { label: "Orders Completed", value: 0, color: "var(--success)" },
        { label: "Orders Pending", value: 0, color: "var(--warning)" },
        { label: "Orders Cancelled", value: 0, color: "var(--danger)" },
      ],
    };
  },
  computed: {
    statsDenominator() {
      const vals = this.metrics.map((m) => m.value);
      return Math.max(...vals, 1);
    },
  },
  async mounted() {
    await this.fetchData();
    this.$nextTick(() => this.renderCharts());
  },
  beforeUnmount() {
    this.charts.forEach((c) => c.destroy());
  },
  methods: {
    async fetchData() {
      try {
        const [orderRes, chiefRes, userRes] = await Promise.all([
          axios.get("/api/v2/shop-owner-profile/order/admin/all"),
          axios.get("/api/v2/shop-owner-profile/"),
          axios.get("/api/v1/users/"),
        ]);
        const orderData = orderRes.data;
        this.orders = orderData.orders || [];
        const chiefsRaw = Array.isArray(chiefRes.data)
          ? chiefRes.data
          : chiefRes.data.profiles
          ? chiefRes.data.profiles
          : chiefRes.data.chiefs
          ? chiefRes.data.chiefs
          : [];
        this.chiefs = chiefsRaw;
        this.users = Array.isArray(userRes.data) ? userRes.data : [];

        // Update KPIs
        const completed = this.orders.filter(
          (o) => o.order_status === "completed"
        );
        const totalRevenue = completed.reduce((s, o) => s + (o.total || 0), 0);
        const avgRating = completed
          .filter((o) => o.rating)
          .reduce((s, o) => s + (o.rating || 0), 0);
        const avgRatingVal = completed.filter((o) => o.rating).length
          ? (avgRating / completed.filter((o) => o.rating).length).toFixed(1)
          : "â€”";

        this.kpis[0].value = `EGP ${totalRevenue.toLocaleString()}`;
        this.kpis[1].value = String(this.users.length);
        this.kpis[2].value = String(this.orders.length);
        this.kpis[3].value = avgRatingVal;

        // Update metrics
        this.metrics[0].value = chiefsRaw.length;
        this.metrics[1].value = completed.length;
        this.metrics[2].value = this.orders.filter(
          (o) => o.order_status === "pending" || o.order_status === "accepted"
        ).length;
        this.metrics[3].value = this.orders.filter(
          (o) => o.order_status === "cancelled"
        ).length;
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to load analytics data",
        });
      } finally {
        this.loading = false;
      }
    },
    exportAnalytics() {
      store.showToast({
        type: "info",
        title: "Export Started",
        message: "Analytics report is being prepared for download.",
      });
    },
    renderCharts() {
      const style = getComputedStyle(document.documentElement);
      const brand = style.getPropertyValue("--brand").trim() || "#c9a24b";
      const brandLight =
        style.getPropertyValue("--brand-light").trim() || "#e4c97a";
      const textMuted =
        style.getPropertyValue("--text-muted").trim() || "#a39d97";
      const gridColor = style.getPropertyValue("--border").trim() || "#eae3d3";
      const commonOpts = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              font: { family: "Plus Jakarta Sans", size: 11 },
              color: textMuted,
            },
          },
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: {
              font: { family: "Plus Jakarta Sans", size: 10 },
              color: textMuted,
            },
          },
          y: {
            grid: { color: gridColor },
            ticks: {
              font: { family: "Plus Jakarta Sans", size: 10 },
              color: textMuted,
            },
          },
        },
      };

      // Aggregate orders by month from createdAt
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      const monthlyOrders = new Array(12).fill(0);
      const monthlyRevenue = new Array(12).fill(0);
      this.orders.forEach((o) => {
        if (o.createdAt) {
          const d = new Date(o.createdAt);
          const m = d.getMonth();
          monthlyOrders[m]++;
          if (o.order_status === "completed") monthlyRevenue[m] += o.total || 0;
        }
      });
      const currentMonth = new Date().getMonth();
      const recentMonths = [];
      const recentOrders = [];
      const recentRevenue = [];
      for (let i = 5; i >= 0; i--) {
        const idx = (currentMonth - i + 12) % 12;
        recentMonths.push(months[idx]);
        recentOrders.push(monthlyOrders[idx]);
        recentRevenue.push(Math.round(monthlyRevenue[idx] / 1000));
      }

      // Aggregate by order status for pie
      const statusLabels = [];
      const statusData = [];
      const statusColors = [];
      const colorMap = {
        pending: "#d97706",
        accepted: "#2563eb",
        preparing: "#7c3aed",
        ready: "#16a34a",
        out_for_delivery: brand,
        completed: brandLight,
        cancelled: "#ef4444",
      };
      const statusCounts = {};
      this.orders.forEach((o) => {
        const s = o.order_status || "unknown";
        statusCounts[s] = (statusCounts[s] || 0) + 1;
      });
      Object.entries(statusCounts).forEach(([k, v]) => {
        statusLabels.push(k.replace(/_/g, " "));
        statusData.push(v);
        statusColors.push(colorMap[k] || "#a39d97");
      });

      // Destroy existing charts
      this.charts.forEach((c) => c.destroy());
      this.charts = [];

      // Line Chart (User Growth â†’ Orders over time)
      this.charts.push(
        new Chart(this.$refs.lineChart, {
          type: "line",
          data: {
            labels: recentMonths,
            datasets: [
              {
                label: "Orders",
                data: recentOrders,
                borderColor: brand,
                backgroundColor: brand + "18",
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: brand,
              },
            ],
          },
          options: {
            ...commonOpts,
            plugins: { ...commonOpts.plugins, legend: { display: false } },
          },
        })
      );

      // Bar Chart (Orders by Status)
      this.charts.push(
        new Chart(this.$refs.barChart, {
          type: "bar",
          data: {
            labels: statusLabels,
            datasets: [
              {
                label: "Orders",
                data: statusData,
                backgroundColor: statusColors.map((c) => c + "cc"),
                borderRadius: 8,
                maxBarThickness: 40,
              },
            ],
          },
          options: {
            ...commonOpts,
            plugins: { ...commonOpts.plugins, legend: { display: false } },
          },
        })
      );

      // Pie Chart (Order Status Distribution)
      this.charts.push(
        new Chart(this.$refs.pieChart, {
          type: "doughnut",
          data: {
            labels: statusLabels,
            datasets: [
              {
                data: statusData,
                backgroundColor: statusColors,
                borderWidth: 0,
                spacing: 3,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "65%",
            plugins: {
              legend: {
                position: "bottom",
                labels: {
                  font: { family: "Plus Jakarta Sans", size: 11 },
                  color: textMuted,
                  padding: 16,
                  usePointStyle: true,
                  pointStyleWidth: 8,
                },
              },
            },
          },
        })
      );

      // Area Chart (Revenue + Orders per month)
      this.charts.push(
        new Chart(this.$refs.areaChart, {
          type: "line",
          data: {
            labels: recentMonths,
            datasets: [
              {
                label: "Orders",
                data: recentOrders,
                borderColor: brand,
                backgroundColor: brand + "15",
                fill: true,
                tension: 0.4,
              },
              {
                label: "Revenue (K)",
                data: recentRevenue,
                borderColor: "#2563eb",
                backgroundColor: "#2563eb10",
                fill: true,
                tension: 0.4,
              },
            ],
          },
          options: commonOpts,
        })
      );
    },
  },
};
</script>

<style scoped>
.analytics-page {
  max-width: 1280px;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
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
.charts-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}
.charts-grid-3 {
  grid-template-columns: 1fr 2fr;
}
@media (max-width: 900px) {
  .charts-grid,
  .charts-grid-3 {
    grid-template-columns: 1fr;
  }
  .charts-grid-3 .pcard {
    grid-column: span 1 !important;
  }
}
.chart-card .pcard-body {
  height: 300px;
  position: relative;
}
.chart-body-sm {
  height: 280px;
}
.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-shrink: 0;
}
@media (max-width: 600px) {
  .header-actions {
    flex-wrap: wrap;
  }
}
.filter-select {
  border: 1.5px solid var(--border);
  background: var(--bg);
  border-radius: var(--r-md);
  padding: 10px 14px;
  font-size: 0.85rem;
  color: var(--text-primary);
  font-family: var(--font-body);
  outline: none;
  cursor: pointer;
}
.filter-select:focus {
  border-color: var(--brand);
}
.perf-grid {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.perf-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.perf-bar-wrap {
  height: 8px;
  background: var(--border);
  border-radius: 99px;
  overflow: hidden;
}
.perf-bar {
  height: 100%;
  border-radius: 99px;
  transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}
.perf-info {
  display: flex;
  justify-content: space-between;
}
.perf-label {
  font-size: 0.8rem;
  color: var(--text-secondary);
  font-weight: 500;
}
.perf-val {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-primary);
}
</style>

