<template>
  <div class="users-page">
    <!-- ═══════════════════════════════════════════════════ PAGE HEADER -->
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">Management</div>
        <h1 class="page-title">Users</h1>
        <p class="page-subtitle">
          Manage all platform users — customers, chefs, and delivery drivers.
        </p>
      </div>
      <div class="header-actions">
        <button class="btn-ghost" @click="exportUsers">
          <i class="bi bi-download"></i> Export
        </button>
        <button class="btn-brand" @click="openCreateModal">
          <i class="bi bi-plus-lg"></i> Add User
        </button>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════ STATS CARDS -->
    <div class="stats-grid">
      <div class="stat-card" v-for="s in userStats" :key="s.label">
        <div class="stat-icon" :style="{ background: s.bg, color: s.color }">
          <i :class="s.icon"></i>
        </div>
        <div class="stat-value">{{ s.value }}</div>
        <div class="stat-label">{{ s.label }}</div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════════ FILTER BAR -->
    <div class="pcard filter-card">
      <div class="pcard-body" style="padding: 14px 20px">
        <div class="filter-row">
          <div class="field-icon-wrap search-wrap">
            <i class="field-icon bi bi-search"></i>
            <input
              class="field-input"
              v-model="searchQ"
              placeholder="Search by name or email..."
            />
          </div>
          <select class="filter-select" v-model="filterType">
            <option value="">All Users</option>
            <option value="customer">Customers</option>
            <option value="chef">Chefs</option>
            <option value="driver">Drivers</option>
          </select>
          <select class="filter-select" v-model="filterPlan">
            <option value="">All Plans</option>
            <option value="none">No Plan</option>
            <option value="silver">Silver</option>
            <option value="gold">Gold</option>
            <option value="platinum">Platinum</option>
          </select>
          <select class="filter-select" v-model="filterStatus">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
          <div class="bulk-actions" v-if="selectedIds.length">
            <button class="btn-ghost btn-sm" @click="bulkDelete">
              <i class="bi bi-trash"></i> Delete ({{ selectedIds.length }})
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════ TABLE -->
    <div class="pcard">
      <div class="pcard-body no-pad">
        <!-- Loading -->
        <div v-if="loading" style="padding: 16px">
          <div v-for="n in 6" :key="n" class="loading-row">
            <div
              class="skeleton"
              style="width: 20px; height: 20px; border-radius: 4px"
            ></div>
            <div
              class="skeleton"
              style="width: 36px; height: 36px; border-radius: 50%"
            ></div>
            <div class="skeleton" style="height: 13px; flex: 1"></div>
            <div
              class="skeleton"
              style="height: 22px; width: 60px; border-radius: 99px"
            ></div>
            <div
              class="skeleton"
              style="height: 22px; width: 70px; border-radius: 99px"
            ></div>
          </div>
        </div>

        <!-- Empty -->
        <div v-else-if="!paginatedUsers.length" class="empty-state">
          <div class="empty-state-icon"><i class="bi bi-people"></i></div>
          <h6>
            {{ users.length === 0 ? "No users yet" : "No results found" }}
          </h6>
          <p>
            {{
              users.length === 0
                ? "Add your first user to get started."
                : "Try adjusting your filters."
            }}
          </p>
        </div>

        <!-- Table -->
        <div v-else class="table-responsive">
          <table class="premium-table">
            <thead>
              <tr>
                <th style="width: 40px">
                  <input
                    type="checkbox"
                    @change="toggleSelectAll"
                    :checked="allSelected"
                  />
                </th>
                <th @click="sortBy('name')" class="sortable-th">
                  User <i :class="sortIcon('name')"></i>
                </th>
                <th @click="sortBy('email')" class="sortable-th">
                  Email <i :class="sortIcon('email')"></i>
                </th>
                <th>User Type</th>
                <th>Membership Plan</th>
                <th>Status</th>
                <th @click="sortBy('joinedAt')" class="sortable-th">
                  Joined <i :class="sortIcon('joinedAt')"></i>
                </th>
                <th style="text-align: right; padding-right: 20px">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in paginatedUsers" :key="user.id">
                <td>
                  <input
                    type="checkbox"
                    :checked="selectedIds.includes(user.id)"
                    @change="toggleSelect(user.id)"
                  />
                </td>
                <td>
                  <div class="profile-cell">
                    <div class="avatar" :class="avatarClass(user.userType)">
                      {{ getInitials(user.name) }}
                    </div>
                    <span class="profile-name">{{ user.name }}</span>
                  </div>
                </td>
                <td>
                  <span
                    style="font-size: 0.85rem; color: var(--text-secondary)"
                    >{{ user.email }}</span
                  >
                </td>
                <td>
                  <span
                    class="badge-pill"
                    :class="typeBadgeClass(user.userType)"
                  >
                    <i :class="typeIcon(user.userType)"></i>
                    {{ capitalize(user.userType) }}
                  </span>
                </td>
                <td>
                  <span
                    v-if="user.plan && user.plan !== 'none'"
                    class="plan-badge"
                    :class="`plan-${user.plan}`"
                  >
                    <i :class="planIcon(user.plan)"></i>
                    {{ capitalize(user.plan) }}
                  </span>
                  <span v-else class="no-plan">—</span>
                </td>
                <td>
                  <span :class="['badge-pill', statusClass(user.status)]">
                    <i :class="statusIcon(user.status)"></i>
                    {{ capitalize(user.status) }}
                  </span>
                </td>
                <td>
                  <span class="date-text">{{ formatDate(user.joinedAt) }}</span>
                </td>
                <td>
                  <div class="table-actions">
                    <button
                      class="btn-icon-sq edit"
                      @click="viewUser(user)"
                      title="View Details"
                    >
                      <i class="bi bi-eye"></i>
                    </button>
                    <button
                      class="btn-icon-sq edit"
                      @click="editUser(user)"
                      title="Edit"
                    >
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button
                      v-if="user.status === 'active'"
                      class="btn-icon-sq warn"
                      @click="suspendUser(user)"
                      title="Suspend"
                    >
                      <i class="bi bi-pause-fill"></i>
                    </button>
                    <button
                      v-if="user.status === 'suspended'"
                      class="btn-icon-sq success"
                      @click="reactivateUser(user)"
                      title="Reactivate"
                    >
                      <i class="bi bi-arrow-counterclockwise"></i>
                    </button>
                    <button
                      class="btn-icon-sq danger"
                      @click="confirmDelete(user)"
                      title="Delete"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <PaginationBar
          :currentPage="page"
          :totalItems="filteredUsers.length"
          :perPage="perPage"
          @page-change="page = $event"
        />
      </div>
    </div>

    <!-- ══════════════════════════════════════════ CREATE / EDIT MODAL -->
    <ModalPanel
      :visible="showModal"
      :title="editingUser ? 'Edit User' : 'Create User'"
      icon="bi bi-person-plus-fill"
      size="lg"
      @close="showModal = false"
    >
      <div class="form-grid-2">
        <div class="form-field">
          <label class="field-label">Full Name</label>
          <input
            class="field-input"
            v-model="form.name"
            placeholder="Full name"
          />
        </div>
        <div class="form-field">
          <label class="field-label">Email</label>
          <input
            class="field-input"
            type="email"
            v-model="form.email"
            placeholder="email@example.com"
          />
        </div>
        <div class="form-field">
          <label class="field-label">Phone</label>
          <input
            class="field-input"
            v-model="form.phone"
            placeholder="+20 100 000 0000"
          />
        </div>
        <div class="form-field">
          <label class="field-label">User Type</label>
          <select class="field-select" v-model="form.userType">
            <option value="customer">Customer</option>
            <option value="chef">Chef</option>
            <option value="driver">Driver</option>
          </select>
        </div>
        <div class="form-field">
          <label class="field-label">Status</label>
          <select class="field-select" v-model="form.status">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        <div class="form-field">
          <label class="field-label">Membership Plan</label>
          <select class="field-select" v-model="form.plan">
            <option value="none">No Plan</option>
            <option value="silver">Silver</option>
            <option value="gold">Gold</option>
            <option value="platinum">Platinum</option>
          </select>
        </div>

        <!-- Chef-specific fields -->
        <template v-if="form.userType === 'chef'">
          <div class="form-field form-full">
            <div class="form-section-label">Chef Information</div>
          </div>
          <div class="form-field">
            <label class="field-label">Kitchen Name</label>
            <input
              class="field-input"
              v-model="form.kitchenName"
              placeholder="Kitchen name"
            />
          </div>
          <div class="form-field">
            <label class="field-label">Cuisine Type</label>
            <input
              class="field-input"
              v-model="form.cuisineType"
              placeholder="e.g. Italian, Egyptian..."
            />
          </div>
          <div class="form-field">
            <label class="field-label">Region</label>
            <input
              class="field-input"
              v-model="form.region"
              placeholder="City / District"
            />
          </div>
        </template>

        <!-- Driver-specific fields -->
        <template v-if="form.userType === 'driver'">
          <div class="form-field form-full">
            <div class="form-section-label">Driver Information</div>
          </div>
          <div class="form-field">
            <label class="field-label">Region</label>
            <input
              class="field-input"
              v-model="form.region"
              placeholder="Delivery region"
            />
          </div>
          <div class="form-field">
            <label class="field-label">Vehicle Type</label>
            <select class="field-select" v-model="form.vehicleType">
              <option value="Motorcycle">Motorcycle</option>
              <option value="Car">Car</option>
              <option value="Bicycle">Bicycle</option>
              <option value="Van">Van</option>
            </select>
          </div>
          <div class="form-field">
            <label class="field-label">Vehicle Model</label>
            <input
              class="field-input"
              v-model="form.vehicleModel"
              placeholder="e.g. Toyota Corolla 2022"
            />
          </div>
        </template>
      </div>

      <template #footer>
        <button class="btn-ghost" @click="showModal = false">Cancel</button>
        <button class="btn-brand" @click="saveUser">
          <i class="bi bi-check-lg"></i>
          {{ editingUser ? "Save Changes" : "Create User" }}
        </button>
      </template>
    </ModalPanel>

    <!-- ══════════════════════════════════════════════ VIEW DETAILS MODAL -->
    <ModalPanel
      :visible="showViewModal"
      title="User Details"
      icon="bi bi-person-fill"
      size="xl"
      @close="showViewModal = false"
    >
      <div v-if="viewingUser" class="user-detail">
        <!-- Profile header -->
        <div class="detail-header">
          <div
            class="avatar avatar-xl"
            :class="avatarClass(viewingUser.userType)"
          >
            {{ getInitials(viewingUser.name) }}
          </div>
          <div class="detail-header-info">
            <h3 style="margin: 0 0 6px">{{ viewingUser.name }}</h3>
            <p
              style="
                color: var(--text-muted);
                margin: 0 0 8px;
                font-size: 0.875rem;
              "
            >
              {{ viewingUser.email }}
            </p>
            <div
              style="
                display: flex;
                gap: 8px;
                flex-wrap: wrap;
                align-items: center;
              "
            >
              <span
                class="badge-pill"
                :class="typeBadgeClass(viewingUser.userType)"
              >
                <i :class="typeIcon(viewingUser.userType)"></i>
                {{ capitalize(viewingUser.userType) }}
              </span>
              <span :class="['badge-pill', statusClass(viewingUser.status)]">
                <i :class="statusIcon(viewingUser.status)"></i>
                {{ capitalize(viewingUser.status) }}
              </span>
              <span
                v-if="viewingUser.plan && viewingUser.plan !== 'none'"
                class="plan-badge"
                :class="`plan-${viewingUser.plan}`"
              >
                <i :class="planIcon(viewingUser.plan)"></i>
                {{ capitalize(viewingUser.plan) }}
              </span>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <!-- Basic Info -->
        <div class="detail-section-title">
          <i class="bi bi-person-fill"></i> Personal Information
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Full Name</span>
            <span class="detail-value">{{ viewingUser.name }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Email</span>
            <span class="detail-value">{{ viewingUser.email }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Phone</span>
            <span class="detail-value">{{ viewingUser.phone || "—" }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Joined Date</span>
            <span class="detail-value">{{
              formatDate(viewingUser.joinedAt)
            }}</span>
          </div>
        </div>

        <!-- ── CUSTOMER ── -->
        <template v-if="viewingUser.userType === 'customer'">
          <div class="divider"></div>
          <div class="detail-section-title">
            <i class="bi bi-bag-fill"></i> Order Statistics
          </div>
          <div class="metrics-grid">
            <div class="metric-card">
              <div
                class="metric-icon"
                style="background: var(--brand-pale); color: var(--brand)"
              >
                <i class="bi bi-bag-check-fill"></i>
              </div>
              <div class="metric-value">
                {{ viewingUser.stats?.totalOrders ?? 0 }}
              </div>
              <div class="metric-label">Total Orders</div>
            </div>
            <div class="metric-card metric-highlight">
              <div
                class="metric-icon"
                style="
                  background: rgba(22, 163, 74, 0.12);
                  color: var(--success);
                "
              >
                <i class="bi bi-cash-stack"></i>
              </div>
              <div class="metric-value">
                ${{ (viewingUser.stats?.totalSpent ?? 0).toLocaleString() }}
              </div>
              <div class="metric-label">Total Spent</div>
            </div>
            <div class="metric-card">
              <div
                class="metric-icon"
                style="background: var(--info-bg); color: var(--info)"
              >
                <i class="bi bi-clock-history"></i>
              </div>
              <div class="metric-value">
                {{
                  viewingUser.stats?.lastOrderDate
                    ? formatDate(viewingUser.stats.lastOrderDate)
                    : "—"
                }}
              </div>
              <div class="metric-label">Last Order</div>
            </div>
          </div>
        </template>

        <!-- ── CHEF ── -->
        <template v-if="viewingUser.userType === 'chef'">
          <div class="divider"></div>
          <div class="detail-section-title">
            <i class="bi bi-person-workspace"></i> Chef Information
          </div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">Kitchen Name</span>
              <span class="detail-value">{{
                viewingUser.kitchenName || "—"
              }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Cuisine Type</span>
              <span class="detail-value">{{
                viewingUser.cuisineType || "—"
              }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Region</span>
              <span class="detail-value">{{ viewingUser.region || "—" }}</span>
            </div>
          </div>
          <div class="divider"></div>
          <div class="detail-section-title">
            <i class="bi bi-graph-up-arrow"></i> Performance Metrics
          </div>
          <div class="metrics-grid metrics-grid-4">
            <div class="metric-card metric-highlight">
              <div
                class="metric-icon"
                style="
                  background: rgba(22, 163, 74, 0.12);
                  color: var(--success);
                "
              >
                <i class="bi bi-cash-stack"></i>
              </div>
              <div class="metric-value">
                ${{ (viewingUser.stats?.totalRevenue ?? 0).toLocaleString() }}
              </div>
              <div class="metric-label">Total Revenue</div>
            </div>
            <div class="metric-card">
              <div
                class="metric-icon"
                style="background: var(--brand-pale); color: var(--brand)"
              >
                <i class="bi bi-bag-check-fill"></i>
              </div>
              <div class="metric-value">
                {{ viewingUser.stats?.totalOrders ?? 0 }}
              </div>
              <div class="metric-label">Orders Cooked</div>
            </div>
            <div class="metric-card">
              <div
                class="metric-icon"
                style="background: #fef3c7; color: #d97706"
              >
                <i class="bi bi-star-fill"></i>
              </div>
              <div class="metric-value">
                {{ viewingUser.stats?.rating ?? "—" }}
              </div>
              <div class="metric-label">Avg Rating</div>
            </div>
            <div class="metric-card">
              <div
                class="metric-icon"
                style="background: var(--info-bg); color: var(--info)"
              >
                <i class="bi bi-egg-fried"></i>
              </div>
              <div class="metric-value">
                {{ viewingUser.stats?.activeDishes ?? 0 }}
              </div>
              <div class="metric-label">Active Dishes</div>
            </div>
          </div>
          <div class="divider"></div>
          <div class="detail-section-title">
            <i class="bi bi-crown-fill"></i> Membership
          </div>
          <div class="plan-comparison">
            <div
              v-for="p in ['silver', 'gold', 'platinum']"
              :key="p"
              class="plan-option"
              :class="{ 'plan-option-active': viewingUser.plan === p }"
            >
              <span class="plan-badge plan-badge-lg" :class="`plan-${p}`">
                <i :class="planIcon(p)"></i> {{ capitalize(p) }}
              </span>
              <i
                v-if="viewingUser.plan === p"
                class="bi bi-check-circle-fill plan-check"
              ></i>
            </div>
          </div>
        </template>

        <!-- ── DRIVER ── -->
        <template v-if="viewingUser.userType === 'driver'">
          <div class="divider"></div>
          <div class="detail-section-title">
            <i class="bi bi-truck"></i> Delivery Information
          </div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">Region</span>
              <span class="detail-value">{{ viewingUser.region || "—" }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Vehicle Type</span>
              <span class="detail-value">{{
                viewingUser.vehicleType || "—"
              }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Vehicle Model</span>
              <span class="detail-value">{{
                viewingUser.vehicleModel || "—"
              }}</span>
            </div>
          </div>
          <div class="divider"></div>
          <div class="detail-section-title">
            <i class="bi bi-graph-up-arrow"></i> Performance Metrics
          </div>
          <div class="metrics-grid metrics-grid-4">
            <div class="metric-card">
              <div
                class="metric-icon"
                style="background: var(--brand-pale); color: var(--brand)"
              >
                <i class="bi bi-box-seam-fill"></i>
              </div>
              <div class="metric-value">
                {{ viewingUser.stats?.totalOrders ?? 0 }}
              </div>
              <div class="metric-label">Orders Delivered</div>
            </div>
            <div class="metric-card metric-highlight">
              <div
                class="metric-icon"
                style="
                  background: rgba(22, 163, 74, 0.12);
                  color: var(--success);
                "
              >
                <i class="bi bi-cash-stack"></i>
              </div>
              <div class="metric-value">
                ${{ (viewingUser.stats?.totalRevenue ?? 0).toLocaleString() }}
              </div>
              <div class="metric-label">Total Revenue</div>
            </div>
            <div class="metric-card">
              <div
                class="metric-icon"
                style="background: #fef3c7; color: #d97706"
              >
                <i class="bi bi-star-fill"></i>
              </div>
              <div class="metric-value">
                {{ viewingUser.stats?.rating ?? "—" }}
              </div>
              <div class="metric-label">Avg Rating</div>
            </div>
            <div class="metric-card">
              <div
                class="metric-icon"
                style="background: var(--info-bg); color: var(--info)"
              >
                <i class="bi bi-percent"></i>
              </div>
              <div class="metric-value">
                {{ viewingUser.stats?.completionRate ?? 0 }}%
              </div>
              <div class="metric-label">Completion Rate</div>
            </div>
          </div>
          <div class="divider"></div>
          <div class="detail-section-title">
            <i class="bi bi-crown-fill"></i> Membership
          </div>
          <div class="plan-comparison">
            <div
              v-for="p in ['silver', 'gold', 'platinum']"
              :key="p"
              class="plan-option"
              :class="{ 'plan-option-active': viewingUser.plan === p }"
            >
              <span class="plan-badge plan-badge-lg" :class="`plan-${p}`">
                <i :class="planIcon(p)"></i> {{ capitalize(p) }}
              </span>
              <i
                v-if="viewingUser.plan === p"
                class="bi bi-check-circle-fill plan-check"
              ></i>
            </div>
          </div>
        </template>

        <!-- Activity Log -->
        <div class="divider"></div>
        <h6 class="activity-title">Activity Log</h6>
        <div class="activity-log">
          <div
            class="log-item"
            v-for="log in getUserLogs(viewingUser)"
            :key="log.id"
          >
            <div class="activity-dot" :style="{ background: log.color }"></div>
            <div class="activity-content">
              <span class="activity-text">{{ log.text }}</span>
              <span class="activity-time">{{ log.time }}</span>
            </div>
          </div>
        </div>
      </div>
    </ModalPanel>

    <!-- ══════════════════════════════════════════════════ DELETE CONFIRM -->
    <ConfirmDialog
      :visible="showDeleteConfirm"
      title="Delete User"
      message="This action cannot be undone. The user's data will be permanently removed."
      type="danger"
      confirmText="Delete"
      confirmIcon="bi bi-trash"
      @confirm="doDelete"
      @cancel="showDeleteConfirm = false"
    />
  </div>
</template>

<script>
import axios from "axios";
import store from "@/store";
import ModalPanel from "@/components/ModalPanel.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import PaginationBar from "@/components/PaginationBar.vue";

export default {
  name: "UsersPage",
  components: { ModalPanel, ConfirmDialog, PaginationBar },

  data() {
    return {
      store,
      loading: true,
      searchQ: "",
      filterType: "",
      filterPlan: "",
      filterStatus: "",
      page: 1,
      perPage: 10,
      sortField: "name",
      sortDir: "asc",
      selectedIds: [],

      showModal: false,
      showViewModal: false,
      showDeleteConfirm: false,

      editingUser: null,
      viewingUser: null,
      deletingUser: null,

      form: {
        name: "",
        email: "",
        phone: "",
        userType: "customer",
        status: "active",
        plan: "none",
        kitchenName: "",
        cuisineType: "",
        region: "",
        vehicleType: "Motorcycle",
        vehicleModel: "",
      },
      users: [],
    };
  },

  computed: {
    userStats() {
      const u = this.users;
      return [
        {
          label: "Total Users",
          value: u.length,
          icon: "bi bi-people-fill",
          bg: "rgba(200,120,42,0.12)",
          color: "var(--brand)",
        },
        {
          label: "Customers",
          value: u.filter((x) => x.userType === "customer").length,
          icon: "bi bi-person-fill",
          bg: "rgba(37,99,235,0.10)",
          color: "var(--info)",
        },
        {
          label: "Chefs",
          value: u.filter((x) => x.userType === "chef").length,
          icon: "bi bi-person-workspace",
          bg: "rgba(200,120,42,0.10)",
          color: "var(--brand)",
        },
        {
          label: "Drivers",
          value: u.filter((x) => x.userType === "driver").length,
          icon: "bi bi-truck",
          bg: "rgba(168,85,247,0.10)",
          color: "#9333ea",
        },
        {
          label: "Active Users",
          value: u.filter((x) => x.status === "active").length,
          icon: "bi bi-check-circle-fill",
          bg: "rgba(22,163,74,0.10)",
          color: "var(--success)",
        },
        {
          label: "Suspended Users",
          value: u.filter((x) => x.status === "suspended").length,
          icon: "bi bi-slash-circle-fill",
          bg: "rgba(220,38,38,0.10)",
          color: "var(--danger)",
        },
      ];
    },

    filteredUsers() {
      let result = this.users.filter((u) => {
        const q = this.searchQ.toLowerCase();
        const matchSearch =
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q);
        const matchType = !this.filterType || u.userType === this.filterType;
        const matchPlan =
          !this.filterPlan ||
          (this.filterPlan === "none"
            ? !u.plan || u.plan === "none"
            : u.plan === this.filterPlan);
        const matchStatus =
          !this.filterStatus || u.status === this.filterStatus;
        return matchSearch && matchType && matchPlan && matchStatus;
      });
      result.sort((a, b) => {
        const va = a[this.sortField] || "";
        const vb = b[this.sortField] || "";
        return this.sortDir === "asc"
          ? va.localeCompare(vb)
          : vb.localeCompare(va);
      });
      return result;
    },

    paginatedUsers() {
      const start = (this.page - 1) * this.perPage;
      return this.filteredUsers.slice(start, start + this.perPage);
    },

    allSelected() {
      return (
        this.paginatedUsers.length > 0 &&
        this.paginatedUsers.every((u) => this.selectedIds.includes(u.id))
      );
    },
  },

  mounted() {
    this.loadUsers();
  },

  methods: {
    async loadUsers() {
      this.loading = true;
      try {
        const [usersRes, chefRes, driverRes, custRes] = await Promise.all([
          axios.get("/api/v1/users/").catch(() => ({ data: { data: [] } })),
          axios
            .get("/api/v2/shop-owner-profile/")
            .catch(() => ({ data: { profiles: [] } })),
          axios
            .get("/api/v2/driver-profile/")
            .catch(() => ({ data: { profiles: [] } })),
          axios
            .get("/api/v1/customer-profile/")
            .catch(() => ({ data: { response: [] } })),
        ]);

        const allUsers = usersRes.data?.data || usersRes.data?.users || [];
        const chefProfiles = chefRes.data?.profiles || [];
        const driverProfiles = driverRes.data?.profiles || [];
        const custProfiles =
          custRes.data?.response || custRes.data?.profiles || [];

        const chefByAuth = new Map();
        for (const cp of chefProfiles)
          if (cp.auth_id) chefByAuth.set(String(cp.auth_id), cp);
        const driverByAuth = new Map();
        for (const dp of driverProfiles)
          if (dp.auth_id) driverByAuth.set(String(dp.auth_id), dp);
        const custByAuth = new Map();
        for (const cp of custProfiles)
          if (cp.auth_id) custByAuth.set(String(cp.auth_id), cp);

        const merged = [];

        for (const u of allUsers) {
          const uid = u._id || u.id;
          const uidStr = String(uid);
          const chefP = chefByAuth.get(uidStr);
          const driverP = driverByAuth.get(uidStr);
          const custP = custByAuth.get(uidStr);

          if (chefP) {
            merged.push(this._mapChefUser(u, chefP));
          } else if (driverP) {
            merged.push(this._mapDriverUser(u, driverP));
          } else {
            merged.push(this._mapCustomerUser(u, custP));
          }
        }

        for (const cp of chefProfiles) {
          const aid = String(cp.auth_id);
          if (!allUsers.some((u) => String(u._id || u.id) === aid)) {
            merged.push(this._mapChefUser(null, cp));
          }
        }
        for (const dp of driverProfiles) {
          const aid = String(dp.auth_id);
          if (!allUsers.some((u) => String(u._id || u.id) === aid)) {
            merged.push(this._mapDriverUser(null, dp));
          }
        }
        for (const cp of custProfiles) {
          const aid = String(cp.auth_id);
          if (!allUsers.some((u) => String(u._id || u.id) === aid)) {
            merged.push(this._mapCustomerUser(null, cp));
          }
        }

        this.users = merged;
      } catch {
        this.users = [];
      }
      this.loading = false;
    },

    _mapChefUser(user, profile) {
      return {
        id: profile._id || profile.id,
        userId: user ? user._id || user.id : profile.auth_id,
        name: profile.name || user?.username || "Unknown",
        email: profile.email || user?.email || "",
        phone: profile.phone || user?.phone_number || "",
        userType: "chef",
        status: this._chefStatus(profile.Verification_Status, user),
        joinedAt: profile.createdAt || user?.createdAt || "",
        plan: "none",
        kitchenName: profile.shop_name || profile.name || "",
        cuisineType: "",
        region: profile.shop_address || "",
        stats: {
          totalRevenue: profile.earnings?.total || 0,
          totalOrders: 0,
          rating: profile.rating || 0,
          activeDishes: 0,
        },
        _profile: profile,
        _user: user,
      };
    },

    _mapDriverUser(user, profile) {
      return {
        id: profile._id || profile.id,
        userId: user ? user._id || user.id : profile.auth_id,
        name: profile.name || user?.username || "Unknown",
        email: profile.email || user?.email || "",
        phone: profile.phone || user?.phone_number || "",
        userType: "driver",
        status: this._driverStatus(profile.Verification_Status, user),
        joinedAt: profile.createdAt || user?.createdAt || "",
        plan: "none",
        region: "",
        vehicleType: profile.vehicle?.type || "",
        vehicleModel: profile.vehicle?.model || "",
        stats: {
          totalOrders: profile.total_deliveries || 0,
          totalRevenue: profile.earnings?.total || 0,
          rating: profile.rating || 0,
          completionRate: 0,
        },
        _profile: profile,
        _user: user,
      };
    },

    _mapCustomerUser(user, profile) {
      return {
        id: user?._id || user?.id || profile?._id || profile?.id,
        userId: user?._id || user?.id || profile?.auth_id,
        name:
          profile?.name ||
          user?.username ||
          user?.email?.split("@")[0] ||
          "Unknown",
        email: user?.email || profile?.email || "",
        phone: user?.phone_number || profile?.phone || "",
        userType: "customer",
        status: this._customerStatus(user, profile),
        joinedAt: user?.createdAt || profile?.createdAt || "",
        plan: "none",
        stats: {
          totalOrders: 0,
          totalSpent: 0,
          lastOrderDate: null,
        },
        _profile: profile,
        _user: user,
      };
    },

    _chefStatus(vs, user) {
      if (vs === "approved") return "active";
      if (vs === "rejected") return "suspended";
      if (user && user.isActive === false) return "suspended";
      return "active";
    },

    _driverStatus(vs, user) {
      if (vs === "approved") return "active";
      if (vs === "rejected") return "suspended";
      if (user && user.isActive === false) return "suspended";
      return "active";
    },

    _customerStatus(user, profile) {
      if (user && user.isActive === false) return "suspended";
      if (profile?.status === "inactive") return "inactive";
      return "active";
    },

    /* ── CRUD ── */
    openCreateModal() {
      this.editingUser = null;
      this.form = {
        name: "",
        email: "",
        phone: "",
        userType: "customer",
        status: "active",
        plan: "none",
        kitchenName: "",
        cuisineType: "",
        region: "",
        vehicleType: "Motorcycle",
        vehicleModel: "",
      };
      this.showModal = true;
    },

    editUser(user) {
      this.editingUser = user;
      this.form = {
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        userType: user.userType,
        status: user.status,
        plan: user.plan || "none",
        kitchenName: user.kitchenName || "",
        cuisineType: user.cuisineType || "",
        region: user.region || "",
        vehicleType: user.vehicleType || "Motorcycle",
        vehicleModel: user.vehicleModel || "",
      };
      this.showModal = true;
    },

    viewUser(user) {
      this.viewingUser = user;
      this.showViewModal = true;
    },

    async saveUser() {
      const payload = { ...this.form };
      if (this.editingUser) {
        try {
          const profile = this.editingUser._profile;
          if (this.editingUser.userType === "chef" && profile) {
            await axios.put(`/api/v2/shop-owner-profile/${profile._id}`, {
              name: payload.name,
              phone: payload.phone,
              shop_name: payload.kitchenName,
              shop_address: payload.region,
            });
          } else if (this.editingUser.userType === "driver" && profile) {
            await axios.put(`/api/v2/driver-profile/${profile._id}`, {
              name: payload.name,
              phone: payload.phone,
              vehicle: {
                ...profile.vehicle,
                type: payload.vehicleType?.toLowerCase(),
                model: payload.vehicleModel,
              },
            });
          }
          if (this.editingUser.userId) {
            await axios
              .put(`/api/v1/users/${this.editingUser.userId}/language`, {})
              .catch(() => {});
          }
          Object.assign(this.editingUser, {
            name: payload.name,
            email: payload.email,
            phone: payload.phone,
            kitchenName: payload.kitchenName,
            region: payload.region,
            vehicleType: payload.vehicleType,
            vehicleModel: payload.vehicleModel,
          });
          store.showToast({
            type: "success",
            title: "User Updated",
            message: `${payload.name} has been updated.`,
          });
        } catch {
          store.showToast({
            type: "error",
            title: "Update Failed",
            message: "Could not update user. Please try again.",
          });
        }
      } else {
        store.showToast({
          type: "info",
          title: "Registration Required",
          message:
            "New users must register through the mobile app. Use the Activation Center to verify them.",
        });
      }
      this.showModal = false;
    },

    confirmDelete(user) {
      this.deletingUser = user;
      this.showDeleteConfirm = true;
    },

    async doDelete() {
      if (!this.deletingUser) return;
      const user = this.deletingUser;
      const name = user.name;
      this.deletingUser = null;
      this.showDeleteConfirm = false;
      try {
        const authId = user.userId || user._user?._id || user._profile?.auth_id;
        if (authId) {
          await axios.delete(`/api/v1/users/${authId}`);
        } else {
          await axios.delete(`/api/v2/shop-owner-profile/${user.id}`);
        }
        this.users = this.users.filter((u) => u.id !== user.id);
        store.showToast({
          type: "success",
          title: "User Deleted",
          message: `${name} and all associated data have been permanently deleted.`,
        });
      } catch {
        store.showToast({
          type: "error",
          title: "Delete Failed",
          message: "Could not delete the account. Please try again.",
        });
      }
    },

    async suspendUser(user) {
      try {
        if (user.userType === "chef" && user._profile) {
          await axios.patch(
            `/api/v2/shop-owner-profile/${user._profile._id}/reject-verification`,
            { reason: "Suspended by admin" }
          );
        } else if (user.userType === "driver" && user._profile) {
          await axios.patch(
            `/api/v2/driver-profile/${user._profile._id}/verify`,
            {
              status: "rejected",
              rejectionReason: "Suspended by admin",
            }
          );
        }
        user.status = "suspended";
        store.showToast({
          type: "warning",
          title: "User Suspended",
          message: `${user.name} has been suspended.`,
        });
      } catch {
        store.showToast({
          type: "error",
          title: "Suspend Failed",
          message: "Could not suspend the account.",
        });
      }
    },

    async reactivateUser(user) {
      try {
        if (user.userType === "chef" && user._profile) {
          await axios.patch(
            `/api/v2/shop-owner-profile/${user._profile._id}/approve-verification`
          );
        } else if (user.userType === "driver" && user._profile) {
          await axios.patch(
            `/api/v2/driver-profile/${user._profile._id}/verify`,
            {
              status: "approved",
            }
          );
        }
        user.status = "active";
        store.showToast({
          type: "success",
          title: "User Reactivated",
          message: `${user.name} is now active.`,
        });
      } catch {
        store.showToast({
          type: "error",
          title: "Reactivate Failed",
          message: "Could not reactivate the account.",
        });
      }
    },

    async bulkDelete() {
      const count = this.selectedIds.length;
      for (const id of [...this.selectedIds]) {
        const user = this.users.find((u) => u.id === id);
        if (!user) continue;
        try {
          const authId =
            user.userId || user._user?._id || user._profile?.auth_id;
          if (authId) {
            await axios.delete(`/api/v1/users/${authId}`);
          }
        } catch {
          /* skip individual failures */
        }
      }
      this.users = this.users.filter((u) => !this.selectedIds.includes(u.id));
      this.selectedIds = [];
      store.showToast({
        type: "success",
        title: "Users Deleted",
        message: `${count} user(s) and their associated data have been removed.`,
      });
    },

    toggleSelect(id) {
      this.selectedIds.includes(id)
        ? (this.selectedIds = this.selectedIds.filter((i) => i !== id))
        : this.selectedIds.push(id);
    },

    toggleSelectAll(e) {
      this.selectedIds = e.target.checked
        ? this.paginatedUsers.map((u) => u.id)
        : [];
    },

    sortBy(field) {
      if (this.sortField === field) {
        this.sortDir = this.sortDir === "asc" ? "desc" : "asc";
      } else {
        this.sortField = field;
        this.sortDir = "asc";
      }
    },

    sortIcon(field) {
      if (this.sortField !== field) return "bi bi-chevron-expand";
      return this.sortDir === "asc" ? "bi bi-chevron-up" : "bi bi-chevron-down";
    },

    exportUsers() {
      const rows = [
        ["Name", "Email", "Phone", "Type", "Status", "Joined"],
        ...this.filteredUsers.map((u) => [
          u.name,
          u.email,
          u.phone,
          u.userType,
          u.status,
          u.joinedAt,
        ]),
      ];
      const csv = rows
        .map((r) =>
          r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")
        )
        .join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "users.csv";
      a.click();
      store.showToast({
        type: "info",
        title: "Export Complete",
        message: "User data exported as CSV.",
      });
    },

    /* ── Activity logs ── */
    getUserLogs(user) {
      const logs = [];
      if (user.joinedAt) {
        logs.push({
          id: 1,
          text: "Account created",
          time: this.formatDate(user.joinedAt),
          color: "var(--success)",
        });
      }
      if (user.status === "active") {
        logs.push({
          id: 2,
          text: "Account is active",
          time: "Now",
          color: "var(--info)",
        });
      } else if (user.status === "suspended") {
        logs.push({
          id: 2,
          text: "Account suspended",
          time: "Recently",
          color: "var(--danger)",
        });
      }
      if (user.userType === "chef" && user._profile) {
        const vs = user._profile.Verification_Status;
        if (vs) {
          logs.push({
            id: 3,
            text: `Verification status: ${vs.replace(/_/g, " ")}`,
            time: "",
            color: vs === "approved" ? "var(--success)" : "var(--brand)",
          });
        }
      }
      return logs;
    },

    /* ── Helpers ── */
    getInitials(name) {
      return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();
    },
    capitalize(s) {
      return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
    },
    formatDate(d) {
      if (!d) return "—";
      try {
        return new Date(d).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      } catch {
        return "—";
      }
    },
    statusClass(s) {
      return (
        {
          active: "badge-active",
          inactive: "badge-pending",
          suspended: "badge-suspended",
        }[s] || ""
      );
    },
    statusIcon(s) {
      return (
        {
          active: "bi bi-check-circle-fill",
          inactive: "bi bi-pause-circle-fill",
          suspended: "bi bi-slash-circle-fill",
        }[s] || ""
      );
    },
    typeBadgeClass(t) {
      return (
        {
          customer: "badge-type-customer",
          chef: "badge-type-chef",
          driver: "badge-type-driver",
        }[t] || ""
      );
    },
    typeIcon(t) {
      return (
        {
          customer: "bi bi-person-fill",
          chef: "bi bi-person-workspace",
          driver: "bi bi-truck",
        }[t] || ""
      );
    },
    avatarClass(t) {
      return { chef: "avatar-chef", driver: "avatar-driver" }[t] || "";
    },
    planIcon(p) {
      return (
        {
          silver: "bi bi-shield-fill",
          gold: "bi bi-star-fill",
          platinum: "bi bi-gem",
        }[p] || ""
      );
    },
  },
};
</script>

<style scoped>
/* ══ Layout ══════════════════════════════════════════════════════════════ */
.users-page {
  max-width: 1380px;
}

/* ══ Stats grid ══════════════════════════════════════════════════════════ */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 700px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* ══ Filter bar ══════════════════════════════════════════════════════════ */
.filter-card {
  margin-bottom: 16px;
}
.filter-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.search-wrap {
  flex: 1;
  min-width: 200px;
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
.btn-sm {
  padding: 7px 14px;
  font-size: 0.8rem;
}

/* ══ Table ═══════════════════════════════════════════════════════════════ */
.profile-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}
.profile-name {
  font-weight: 600;
  font-size: 0.9rem;
}
.date-text {
  font-size: 0.85rem;
  color: var(--text-secondary);
}
.table-actions {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
}
.sortable-th {
  cursor: pointer;
  user-select: none;
}
.sortable-th i {
  font-size: 0.65rem;
  margin-left: 4px;
  opacity: 0.5;
}
.loading-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}
.header-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}

/* ══ Avatar variants ══════════════════════════════════════════════════════ */
.avatar-chef {
  background: linear-gradient(135deg, var(--brand) 0%, var(--brand-light) 100%);
}
.avatar-driver {
  background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
}

/* ══ User type badges ════════════════════════════════════════════════════ */
.badge-type-customer {
  background: var(--info-bg);
  color: var(--info);
}
.badge-type-chef {
  background: var(--brand-pale);
  color: var(--brand);
}
.badge-type-driver {
  background: #f5f3ff;
  color: #9333ea;
}

/* ══ Plan badges (table) ═════════════════════════════════════════════════ */
.plan-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 0.72rem;
  font-weight: 700;
}
.plan-silver {
  background: #f1f5f9;
  color: #475569;
}
.plan-gold {
  background: #fef3c7;
  color: #d97706;
}
.plan-platinum {
  background: #f5f3ff;
  color: #9333ea;
}
.no-plan {
  color: var(--text-muted);
  font-size: 0.85rem;
}

/* ══ Table action buttons ═════════════════════════════════════════════════ */
.btn-icon-sq {
  width: 30px;
  height: 30px;
  border-radius: var(--r-sm);
  border: 1.5px solid var(--border);
  background: var(--bg);
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s;
}
.btn-icon-sq.edit:hover {
  color: var(--brand);
  border-color: var(--brand);
  background: var(--brand-pale);
}
.btn-icon-sq.danger:hover {
  color: var(--danger);
  border-color: var(--danger);
  background: var(--danger-bg);
}
.btn-icon-sq.warn:hover {
  color: var(--warning);
  border-color: var(--warning);
  background: var(--warning-bg);
}
.btn-icon-sq.success:hover {
  color: var(--success);
  border-color: var(--success);
  background: var(--success-bg);
}

/* ══ Edit form ═══════════════════════════════════════════════════════════ */
.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.form-full {
  grid-column: 1 / -1;
}
.form-section-label {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: var(--text-muted);
  padding: 8px 0 0;
  border-top: 1px solid var(--border);
}
@media (max-width: 500px) {
  .form-grid-2 {
    grid-template-columns: 1fr;
  }
}

/* ══ View modal internals ════════════════════════════════════════════════ */
.user-detail {
}
.detail-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}
.detail-header-info {
  flex: 1;
}
.avatar-xl {
  width: 60px !important;
  height: 60px !important;
  font-size: 1.2rem !important;
}

.divider {
  height: 1px;
  background: var(--border);
  margin: 18px 0;
}

.detail-section-title {
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 14px;
}
.detail-section-title i {
  color: var(--brand);
  font-size: 0.9rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}
@media (max-width: 480px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.detail-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  color: var(--text-muted);
}
.detail-value {
  font-size: 0.9rem;
  color: var(--text-primary);
  font-weight: 500;
}

/* ══ Metrics ═════════════════════════════════════════════════════════════ */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.metrics-grid-4 {
  grid-template-columns: repeat(4, 1fr);
}
@media (max-width: 600px) {
  .metrics-grid,
  .metrics-grid-4 {
    grid-template-columns: repeat(2, 1fr);
  }
}
.metric-card {
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: box-shadow 0.2s;
}
.metric-card:hover {
  box-shadow: 0 4px 16px rgba(28, 25, 23, 0.07);
}
.metric-highlight {
  border-color: var(--success);
  background: rgba(22, 163, 74, 0.04);
}
.metric-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
}
.metric-value {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-primary);
  font-family: var(--font-display);
  line-height: 1;
}
.metric-label {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* ══ Plan comparison ═════════════════════════════════════════════════════ */
.plan-comparison {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.plan-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1.5px solid var(--border);
  background: var(--bg);
  transition: all 0.2s;
}
.plan-option-active {
  border-color: var(--brand);
  background: var(--brand-pale);
}
.plan-badge-lg {
  font-size: 0.85rem;
  padding: 5px 14px;
}
.plan-check {
  color: var(--success);
  font-size: 0.9rem;
}

/* ══ Activity log ════════════════════════════════════════════════════════ */
.activity-title {
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--text-muted);
  margin-bottom: 12px;
}
.activity-log {
  display: flex;
  flex-direction: column;
}
.log-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
}
.log-item:last-child {
  border-bottom: none;
}
.activity-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 6px;
  flex-shrink: 0;
}
.activity-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.activity-text {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--text-primary);
}
.activity-time {
  font-size: 0.75rem;
  color: var(--text-muted);
}
</style>
