<template>
  <div class="earnings-settlement">
    <div class="page-header">
      <h2>Earnings Settlement</h2>
      <p class="subtitle">Settle pending earnings for Chefs and Drivers.</p>
    </div>

    <div class="filters">
      <div class="filter-group">
        <label>User Role</label>
        <select v-model="selectedRole">
          <option value="chef">Chefs</option>
          <option value="driver">Drivers</option>
        </select>
      </div>
      <button class="btn-brand" @click="fetchUsers" :disabled="loading">
        <i class="bi bi-arrow-repeat"></i> Refresh
      </button>
    </div>

    <div class="table-responsive">
      <table class="premium-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Total Earnings</th>
            <th>This Week</th>
            <th>Pending</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="5" style="text-align: center">Loading...</td>
          </tr>
          <tr v-else-if="usersWithPending.length === 0">
            <td colspan="5" style="text-align: center">
              No users with pending earnings.
            </td>
          </tr>
          <tr v-for="user in usersWithPending" :key="user._id || user.id">
            <td>{{ user.name || user.kitchenName || "Unknown" }}</td>
            <td>${{ user.earnings?.total || 0 }}</td>
            <td>${{ user.earnings?.this_week || 0 }}</td>
            <td style="color: var(--success); font-weight: bold">
              ${{ user.earnings?.pending || 0 }}
            </td>
            <td>
              <button
                class="btn-brand btn-sm"
                @click="settleEarnings(user._id || user.id)"
              >
                Settle Now
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import store from "@/store";

export default {
  name: "EarningsSettlement",
  data() {
    return {
      selectedRole: "chef",
      users: [],
      loading: false,
    };
  },
  computed: {
    usersWithPending() {
      return this.users.filter((u) => u.earnings && u.earnings.pending > 0);
    },
  },
  mounted() {
    this.fetchUsers();
  },
  watch: {
    selectedRole() {
      this.fetchUsers();
    },
  },
  methods: {
    async fetchUsers() {
      this.loading = true;
      try {
        const url =
          this.selectedRole === "chef"
            ? "https://jewarshopowner-services-production.up.railway.app/api/v2/shop-owner-profile"
            : "https://savoradriverprofile-services-production.up.railway.app/api/v2/driver-profile";
        const res = await axios.get(url);
        this.users = res.data.profiles || res.data.data || [];
      } catch (err) {
        store.showToast({
          type: "error",
          title: "Error",
          message: err.message,
        });
      } finally {
        this.loading = false;
      }
    },
    async settleEarnings(id) {
      this.loading = true;
      try {
        const url =
          this.selectedRole === "chef"
            ? `https://jewarshopowner-services-production.up.railway.app/api/v2/shop-owner-profile/admin/settle-earnings/chef/${id}`
            : `https://savoradriverprofile-services-production.up.railway.app/api/v2/driver-profile/admin/settle-earnings/${id}`;
        await axios.patch(url);
        store.showToast({
          type: "success",
          title: "Success",
          message: "Earnings settled successfully",
        });
        this.fetchUsers();
      } catch (err) {
        store.showToast({
          type: "error",
          title: "Error",
          message: err.message,
        });
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.earnings-settlement {
  padding: 24px;
}
.filters {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  align-items: flex-end;
}
.filter-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
}
.filter-group select {
  padding: 10px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
}
.btn-sm {
  padding: 6px 12px;
  font-size: 0.85rem;
}
</style>

