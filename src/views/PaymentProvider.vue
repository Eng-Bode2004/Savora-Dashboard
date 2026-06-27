<template>
  <div class="payment-provider-page">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">Monetization</div>
        <h1 class="page-title">Payment Providers</h1>
        <p class="page-subtitle">
          Manage online payment providers (Stripe, PayPal, etc.). Active
          providers appear as payment options at checkout.
        </p>
      </div>
      <button class="btn-brand" @click="openAdd">
        <i class="bi bi-plus-lg"></i> Add Provider
      </button>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-icon">
          <i class="bi bi-credit-card-2-front-fill"></i>
        </div>
        <div class="stat-value">{{ providers.length }}</div>
        <div class="stat-label">Total Providers</div>
      </div>
      <div class="stat-card">
        <div
          class="stat-icon"
          style="background: var(--success-bg); color: var(--success)"
        >
          <i class="bi bi-check-circle-fill"></i>
        </div>
        <div class="stat-value">{{ activeCount }}</div>
        <div class="stat-label">Active</div>
      </div>
      <div class="stat-card">
        <div
          class="stat-icon"
          style="background: var(--danger-bg); color: var(--danger)"
        >
          <i class="bi bi-x-circle-fill"></i>
        </div>
        <div class="stat-value">{{ inactiveCount }}</div>
        <div class="stat-label">Inactive</div>
      </div>
    </div>

    <div class="pcard form-card" v-if="showForm">
      <div class="pcard-header">
        <div style="display: flex; align-items: center; gap: 10px">
          <span class="card-heading-icon"
            ><i
              :class="
                editingId ? 'bi bi-pencil-fill' : 'bi bi-plus-circle-fill'
              "
            ></i
          ></span>
          <h5>{{ editingId ? "Edit Provider" : "Add Payment Provider" }}</h5>
        </div>
        <button class="btn-ghost cancel-btn" @click="closeForm">
          <i class="bi bi-x-lg"></i> Cancel
        </button>
      </div>
      <div class="pcard-body">
        <div class="form-grid">
          <div class="form-field">
            <label class="field-label">Display Name *</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-tag"></i>
              <input
                class="field-input"
                type="text"
                v-model="form.name"
                placeholder="e.g. Stripe"
              />
            </div>
          </div>
          <div class="form-field">
            <label class="field-label">Provider Key *</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-key"></i>
              <input
                class="field-input"
                type="text"
                v-model="form.Provider"
                placeholder="e.g. stripe"
              />
            </div>
          </div>
          <div class="form-field">
            <label class="field-label">Account / Wallet *</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-wallet2"></i>
              <input
                class="field-input"
                type="text"
                v-model="form.key"
                placeholder="e.g. 01012345678"
              />
            </div>
          </div>
          <div class="form-field">
            <label class="field-label">Type</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-grid-3x3-gap-fill"></i>
              <select class="field-select" v-model="form.type">
                <option v-for="t in types" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
          </div>
        </div>
        <div class="form-actions">
          <button
            class="btn-brand"
            @click="save"
            :disabled="!form.name || !form.Provider"
          >
            <i :class="editingId ? 'bi bi-check-lg' : 'bi bi-plus-lg'"></i>
            {{ editingId ? "Update Provider" : "Add Provider" }}
          </button>
        </div>
      </div>
    </div>

    <div class="pcard">
      <div class="pcard-header">
        <h5>
          All Providers <span class="count-badge">{{ providers.length }}</span>
        </h5>
        <div class="search-field" v-if="providers.length > 0">
          <i class="bi bi-search search-ico-sm"></i>
          <input
            type="text"
            v-model="searchQ"
            placeholder="Filter..."
            class="search-inp-sm"
          />
        </div>
      </div>
      <div class="pcard-body no-pad">
        <div v-if="!filteredProviders.length" class="empty-state">
          <div class="empty-state-icon">
            <i class="bi bi-credit-card-2-front"></i>
          </div>
          <h6>
            {{
              providers.length === 0 ? "No providers yet" : "No results found"
            }}
          </h6>
          <p>
            {{
              providers.length === 0
                ? "Add your first provider using the button above."
                : "Try a different search term."
            }}
          </p>
        </div>
        <div v-else class="table-responsive">
          <table class="premium-table">
            <thead>
              <tr>
                <th style="width: 60px">#</th>
                <th>Name</th>
                <th>Provider Key</th>
                <th>Type</th>
                <th style="width: 80px">Status</th>
                <th style="width: 100px; text-align: right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(p, i) in filteredProviders" :key="p._id">
                <td>
                  <span class="id-badge">{{ i + 1 }}</span>
                </td>
                <td>
                  <span class="provider-name">{{ p.name }}</span>
                </td>
                <td>
                  <code class="key-badge">{{ p.Provider }}</code>
                </td>
                <td>
                  <span class="pill" :class="'pill-' + p.type">{{
                    p.type
                  }}</span>
                </td>
                <td>
                  <span
                    class="status-dot"
                    :class="p.is_active ? 'active' : 'inactive'"
                  ></span>
                  {{ p.is_active ? "Active" : "Inactive" }}
                </td>
                <td style="text-align: right; white-space: nowrap">
                  <button
                    class="btn-icon-sq edit"
                    @click="toggle(p._id)"
                    title="Toggle active"
                  >
                    <i
                      :class="
                        p.is_active ? 'bi bi-pause-fill' : 'bi bi-play-fill'
                      "
                    ></i>
                  </button>
                  <button
                    class="btn-icon-sq edit"
                    @click="startEdit(p)"
                    title="Edit"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button
                    class="btn-icon-sq danger"
                    @click="confirmDelete(p)"
                    title="Delete"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <ConfirmDialog
      :visible="confirmVisible"
      title="Delete Provider"
      :message="`Delete '${
        confirmTarget?.name || 'this provider'
      }'? This cannot be undone.`"
      confirmLabel="Delete"
      type="danger"
      @confirm="executeDelete"
      @cancel="confirmVisible = false"
    />
  </div>
</template>

<script>
import axios from "axios";
import store from "@/store";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

const API = "/api/v1/payment-provider";
const TYPES = ["card", "wallet", "bank", "offline"];

export default {
  name: "PaymentProvider",
  components: { ConfirmDialog },
  data() {
    return {
      types: TYPES,
      providers: [],
      loading: false,
      searchQ: "",
      showForm: false,
      editingId: null,
      form: { name: "", Provider: "", key: "", type: "card" },
      confirmVisible: false,
      confirmTarget: null,
    };
  },
  computed: {
    activeCount() {
      return this.providers.filter((p) => p.is_active).length;
    },
    inactiveCount() {
      return this.providers.filter((p) => !p.is_active).length;
    },
    filteredProviders() {
      if (!this.searchQ.trim()) return this.providers;
      const q = this.searchQ.toLowerCase();
      return this.providers.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.Provider.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q)
      );
    },
  },
  mounted() {
    this.fetchProviders();
  },
  methods: {
    async fetchProviders() {
      this.loading = true;
      try {
        const res = await axios.get(API);
        const data = res.data?.data ?? [];
        this.providers = Array.isArray(data)
          ? data.map((p) => ({ ...p, _id: p._id || p.id }))
          : [];
      } catch {
        this.providers = [];
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to load payment providers.",
        });
      } finally {
        this.loading = false;
      }
    },
    openAdd() {
      this.editingId = null;
      this.form = { name: "", Provider: "", key: "", type: "card" };
      this.showForm = true;
    },
    closeForm() {
      this.showForm = false;
      this.editingId = null;
    },
    async save() {
      if (!this.form.name || !this.form.Provider) return;
      try {
        if (this.editingId) {
          await axios.put(`${API}/${this.editingId}`, this.form);
          store.showToast({
            type: "success",
            title: "Updated",
            message: "Provider updated.",
          });
        } else {
          await axios.post(API, this.form);
          store.showToast({
            type: "success",
            title: "Added",
            message: "Provider added.",
          });
        }
        this.closeForm();
        this.fetchProviders();
      } catch (e) {
        store.showToast({
          type: "error",
          title: "Error",
          message: e?.response?.data?.message || "Operation failed.",
        });
      }
    },
    async toggle(id) {
      try {
        await axios.patch(`${API}/status/${id}`);
        this.fetchProviders();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to toggle status.",
        });
      }
    },
    startEdit(p) {
      this.editingId = p._id;
      this.form = {
        name: p.name,
        Provider: p.Provider,
        key: p.key || "",
        type: p.type,
      };
      this.showForm = true;
    },
    confirmDelete(p) {
      this.confirmTarget = p;
      this.confirmVisible = true;
    },
    async executeDelete() {
      this.confirmVisible = false;
      if (!this.confirmTarget) return;
      const target = this.confirmTarget;
      this.confirmTarget = null;
      try {
        await axios.delete(`${API}/${target._id}`);
        store.showToast({
          type: "success",
          title: "Deleted",
          message: "Provider deleted.",
        });
        this.fetchProviders();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to delete provider.",
        });
      }
    },
  },
};
</script>

<style scoped>
.payment-provider-page {
  max-width: 960px;
}
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}
.stat-icon {
  width: 46px;
  height: 46px;
  border-radius: var(--r-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  margin-bottom: 14px;
  background: var(--brand-pale);
  color: var(--brand);
}
.form-card {
  margin-bottom: 20px;
}
.card-heading-icon {
  width: 32px;
  height: 32px;
  background: var(--brand-pale);
  color: var(--brand);
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
}
.cancel-btn {
  font-size: 0.85rem;
  gap: 4px;
}
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
}
.form-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}
@media (max-width: 700px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
.count-badge {
  background: var(--brand-pale);
  color: var(--brand);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 99px;
  margin-left: 8px;
}
.search-field {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: var(--r-md);
  padding: 7px 12px;
}
.search-ico-sm {
  color: var(--text-muted);
  font-size: 0.8rem;
}
.search-inp-sm {
  border: none;
  background: none;
  outline: none;
  font-size: 0.8rem;
  color: var(--text-primary);
  width: 120px;
  font-family: var(--font-body);
}
.search-inp-sm::placeholder {
  color: var(--text-muted);
}
.id-badge {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
}
.provider-name {
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-primary);
}
.key-badge {
  font-size: 0.78rem;
  background: var(--bg);
  padding: 3px 8px;
  border-radius: 6px;
  color: var(--text-secondary);
  border: 1px solid var(--border);
}
.pill {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 600;
}
.pill-card {
  background: #eef2ff;
  color: #4f46e5;
}
.pill-wallet {
  background: #fef3c7;
  color: #b45309;
}
.pill-bank {
  background: #d1fae5;
  color: #065f46;
}
.pill-offline {
  background: #f3f4f6;
  color: #374151;
}
.status-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 5px;
}
.status-dot.active {
  background: #22c55e;
  box-shadow: 0 0 6px rgba(34, 197, 94, 0.5);
}
.status-dot.inactive {
  background: #9ca3af;
}
</style>
