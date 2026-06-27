<template>
  <div class="dish-availability-page">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">Kitchen / Inventory</div>
        <h1 class="page-title">Today's Dish Availability</h1>
        <p class="page-subtitle">
          See how many portions of each dish are available today across all
          chefs.
        </p>
      </div>
      <div class="header-actions">
        <span class="date-badge">
          <i class="bi bi-calendar-event me-1"></i>{{ today }}
        </span>
        <button class="btn-ghost" @click="fetchData" :disabled="loading">
          <i class="bi bi-arrow-clockwise" :class="{ spin: loading }"></i>
          Refresh
        </button>
      </div>
    </div>

    <!-- Stats -->
    <div class="stats-row" v-if="!loading">
      <div class="stat-card">
        <div class="stat-icon"><i class="bi bi-box-seam-fill"></i></div>
        <div class="stat-value">{{ rows.length }}</div>
        <div class="stat-label">Dishes with Stock</div>
      </div>
      <div class="stat-card">
        <div
          class="stat-icon"
          style="background: var(--success-bg); color: var(--success)"
        >
          <i class="bi bi-check-circle-fill"></i>
        </div>
        <div class="stat-value">{{ totalAvailable }}</div>
        <div class="stat-label">Total Available</div>
      </div>
      <div class="stat-card">
        <div
          class="stat-icon"
          style="background: var(--danger-bg); color: var(--danger)"
        >
          <i class="bi bi-bag-check-fill"></i>
        </div>
        <div class="stat-value">{{ totalSold }}</div>
        <div class="stat-label">Total Sold</div>
      </div>
      <div class="stat-card">
        <div
          class="stat-icon"
          style="background: var(--info-bg); color: var(--info)"
        >
          <i class="bi bi-archive-fill"></i>
        </div>
        <div class="stat-value">{{ totalRemaining }}</div>
        <div class="stat-label">Remaining</div>
      </div>
    </div>

    <!-- Table -->
    <div class="pcard">
      <div class="pcard-header">
        <div
          style="
            display: flex;
            align-items: center;
            gap: 10px;
            flex-wrap: wrap;
            flex: 1;
          "
        >
          <h5 style="margin: 0">
            Availability Breakdown
            <span class="count-badge">{{ rows.length }}</span>
          </h5>
        </div>
      </div>

      <div class="pcard-body no-pad">
        <!-- Loading -->
        <div v-if="loading" style="padding: 16px">
          <div
            v-for="n in 5"
            :key="n"
            style="
              display: flex;
              align-items: center;
              gap: 16px;
              margin-bottom: 16px;
            "
          >
            <div
              class="skeleton"
              style="height: 14px; width: 35%; border-radius: 6px"
            ></div>
            <div
              class="skeleton"
              style="height: 14px; width: 12%; border-radius: 6px"
            ></div>
            <div
              class="skeleton"
              style="height: 14px; width: 12%; border-radius: 6px"
            ></div>
            <div
              class="skeleton"
              style="height: 14px; width: 12%; border-radius: 6px"
            ></div>
            <div
              class="skeleton"
              style="height: 14px; width: 12%; border-radius: 6px"
            ></div>
          </div>
        </div>

        <!-- Empty -->
        <div v-else-if="rows.length === 0" class="empty-state">
          <div class="empty-state-icon">
            <i class="bi bi-inbox"></i>
          </div>
          <h6>No availability set for today</h6>
          <p>Chefs haven't set their daily stock yet.</p>
        </div>

        <!-- Table -->
        <div v-else class="table-responsive">
          <table class="premium-table">
            <thead>
              <tr>
                <th class="sortable-th" @click="sortBy('dishName')">
                  Dish <i :class="sortIcon('dishName')"></i>
                </th>
                <th class="sortable-th" @click="sortBy('chefs')">
                  Chefs <i :class="sortIcon('chefs')"></i>
                </th>
                <th class="sortable-th" @click="sortBy('available')">
                  Pieces Available
                  <i :class="sortIcon('available')"></i>
                </th>
                <th class="sortable-th" @click="sortBy('sold')">
                  Pieces Sold <i :class="sortIcon('sold')"></i>
                </th>
                <th class="sortable-th" @click="sortBy('remaining')">
                  Remaining <i :class="sortIcon('remaining')"></i>
                </th>
                <th style="text-align: center">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in sortedRows" :key="r.dishId">
                <td>
                  <div style="display: flex; align-items: center; gap: 10px">
                    <div v-if="r.imageUrl" class="dish-thumb">
                      <img
                        :src="r.imageUrl"
                        :alt="r.dishName"
                        style="
                          width: 40px;
                          height: 40px;
                          object-fit: cover;
                          border-radius: 8px;
                        "
                      />
                    </div>
                    <span style="font-weight: 600">{{ r.dishName }}</span>
                  </div>
                </td>
                <td>
                  <span class="text-secondary-sm">{{ r.chefs }}</span>
                </td>
                <td>
                  <span class="fee-value">{{ r.available }}</span>
                </td>
                <td>
                  <span class="fee-value">{{ r.sold }}</span>
                </td>
                <td>
                  <span
                    class="fee-value"
                    :class="{ 'text-danger': r.remaining <= 0 }"
                    >{{ r.remaining }}</span
                  >
                </td>
                <td style="text-align: center">
                  <span
                    class="status-badge"
                    :class="r.remaining > 0 ? 'active' : 'inactive'"
                  >
                    {{ r.remaining > 0 ? "In Stock" : "Sold Out" }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import store from "@/store";

const PREF_CHIEF_API =
  "https://savoradishprefered-services-production.up.railway.app/api/v1/preferred-dishes-chief";
const DISH_API =
  "https://savoradish-services-production.up.railway.app/api/v1/dishes";

export default {
  name: "DishAvailabilityPage",
  data() {
    return {
      loading: false,
      today: "",
      rows: [],
      sortField: "dishName",
      sortDir: "asc",
      dishCache: {},
    };
  },
  computed: {
    totalAvailable() {
      return this.rows.reduce((s, r) => s + r.available, 0);
    },
    totalSold() {
      return this.rows.reduce((s, r) => s + r.sold, 0);
    },
    totalRemaining() {
      return this.rows.reduce((s, r) => s + r.remaining, 0);
    },
    sortedRows() {
      const list = [...this.rows];
      list.sort((a, b) => {
        const va = a[this.sortField] ?? "";
        const vb = b[this.sortField] ?? "";
        const cmp =
          typeof va === "number"
            ? va - vb
            : String(va).localeCompare(String(vb));
        return this.sortDir === "asc" ? cmp : -cmp;
      });
      return list;
    },
  },
  async mounted() {
    const d = new Date();
    this.today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
    await this.fetchData();
  },
  methods: {
    sortBy(field) {
      if (this.sortField === field) {
        this.sortDir = this.sortDir === "asc" ? "desc" : "asc";
      } else {
        this.sortField = field;
        this.sortDir = "asc";
      }
    },
    sortIcon(field) {
      if (this.sortField !== field) return "bi bi-arrow-down-up text-muted";
      return this.sortDir === "asc" ? "bi bi-sort-up" : "bi bi-sort-down";
    },
    async fetchDish(id) {
      if (this.dishCache[id]) return this.dishCache[id];
      try {
        const res = await axios.get(`${DISH_API}/${id}`);
        const dish = res.data?.dish;
        if (dish) this.dishCache[id] = dish;
        return dish;
      } catch {
        return null;
      }
    },
    async fetchData() {
      this.loading = true;
      this.rows = [];
      try {
        const res = await axios.get(
          `${PREF_CHIEF_API}/availability/date/${this.today}`
        );
        const availabilities = res.data?.availabilities ?? [];
        if (!availabilities.length) {
          this.loading = false;
          return;
        }

        // Group by dish_id
        const grouped = {};
        for (const a of availabilities) {
          const did = a.dish_id;
          if (!grouped[did])
            grouped[did] = {
              dishId: did,
              chefIds: new Set(),
              available: 0,
              sold: 0,
            };
          grouped[did].chefIds.add(a.chief_id);
          grouped[did].available += a.pieces_available ?? 0;
          grouped[did].sold += a.pieces_sold ?? 0;
        }

        // Enrich with dish names
        const enriched = await Promise.all(
          Object.values(grouped).map(async (g) => {
            const dish = await this.fetchDish(g.dishId);
            return {
              dishId: g.dishId,
              dishName: dish?.english_name || dish?.name || g.dishId,
              imageUrl: dish?.image || "",
              chefs: g.chefIds.size,
              available: g.available,
              sold: g.sold,
              remaining: g.available - g.sold,
            };
          })
        );

        this.rows = enriched;
      } catch (err) {
        store.showToast({
          type: "error",
          title: "Fetch Failed",
          message:
            err?.response?.data?.message || "Could not load availability data.",
        });
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.dish-thumb img {
  display: block;
}
</style>
