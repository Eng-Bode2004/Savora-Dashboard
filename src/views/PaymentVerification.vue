<template>
  <div class="payment-verification">
    <div class="page-header">
      <div>
        <h2>Payment Verification</h2>
        <p class="text-muted">Approve or reject order payment receipts</p>
      </div>
      <div class="stats-row">
        <div class="stat-badge pending">{{ pendingCount }} Pending</div>
      </div>
    </div>

    <div class="table-container" v-if="!loading">
      <table v-if="orders.length > 0">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer ID</th>
            <th>Items</th>
            <th>Total</th>
            <th>Payment Method</th>
            <th>Receipt</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in orders" :key="o._id">
            <td class="order-id">#{{ o._id?.slice(-8)?.toUpperCase() }}</td>
            <td>{{ o.customer_id?.slice(-8) }}</td>
            <td>
              <span v-for="(item, i) in o.items" :key="i"
                >{{ item.qty }}Ã— {{ item.name }}<br
              /></span>
            </td>
            <td>EGP {{ o.total }}</td>
            <td>{{ o.payment_method }}</td>
            <td>
              <a
                v-if="o.payment_image"
                :href="o.payment_image"
                target="_blank"
                class="receipt-link"
              >
                <i class="bi bi-image"></i> View
              </a>
              <span v-else class="text-muted">No receipt</span>
            </td>
            <td>
              <div class="actions" v-if="o.transaction_status === 'pending'">
                <button
                  class="btn btn-approve"
                  @click="verifyPayment(o._id, 'approved')"
                  :disabled="loadingAction === o._id"
                >
                  <i class="bi bi-check-lg"></i> Approve
                </button>
                <button
                  class="btn btn-reject"
                  @click="rejectOrder(o._id)"
                  :disabled="loadingAction === o._id"
                >
                  <i class="bi bi-x-lg"></i> Reject
                </button>
              </div>
              <span v-else :class="'status-badge ' + o.transaction_status">
                {{ o.transaction_status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty-state">
        <i class="bi bi-check2-circle"></i>
        <p>No pending payments to verify</p>
      </div>
    </div>
    <div v-else class="loading-state">
      <div class="spinner"></div>
      <p>Loading orders...</p>
    </div>

    <ConfirmDialog
      ref="confirmDialog"
      title="Reject Payment?"
      message="Enter a reason for rejecting this payment:"
      :showInput="true"
      inputLabel="Rejection reason"
      @confirm="executeReject"
    />
  </div>
</template>

<script>
import axios from "axios";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import store from "@/store";

export default {
  name: "PaymentVerification",
  components: { ConfirmDialog },
  data() {
    return {
      orders: [],
      loading: true,
      loadingAction: null,
      rejectOrderId: null,
      rejectReason: "",
    };
  },
  computed: {
    pendingCount() {
      return this.orders.filter((o) => o.transaction_status === "pending")
        .length;
    },
  },
  mounted() {
    this.fetchOrders();
  },
  methods: {
    async fetchOrders() {
      this.loading = true;
      try {
        const res = await axios.get(
          "https://jewarshopowner-services-production.up.railway.app/api/v2/shop-owner-profile/admin/pending-payments"
        );
        this.orders = res.data.orders || [];
      } catch (e) {
        const msg =
          e?.response?.data?.message ||
          e.message ||
          "Failed to load pending payments";
        store.showToast({ type: "error", title: "Load Failed", message: msg });
        console.error("Failed to load pending payments", e);
      } finally {
        this.loading = false;
      }
    },
    async verifyPayment(orderId, status) {
      this.loadingAction = orderId;
      try {
        await axios.patch(
          `https://jewarshopowner-services-production.up.railway.app/api/v2/shop-owner-profile/order/${orderId}/payment-verify`,
          { status }
        );
        store.showToast({
          type: "success",
          title: "Payment Verified",
          message: `Order ${status} successfully`,
        });
        this.fetchOrders();
      } catch (e) {
        const msg =
          e?.response?.data?.message || e.message || "Failed to verify payment";
        store.showToast({
          type: "error",
          title: "Verification Failed",
          message: msg,
        });
        console.error("Failed to verify payment", e);
      } finally {
        this.loadingAction = null;
      }
    },
    rejectOrder(orderId) {
      this.rejectOrderId = orderId;
      this.$refs.confirmDialog.show({
        confirmText: "Reject Payment",
        cancelText: "Cancel",
      });
    },
    async executeReject() {
      await this.verifyPayment(this.rejectOrderId, "rejected");
      this.rejectOrderId = null;
      this.rejectReason = "";
    },
  },
};
</script>

<style scoped>
.payment-verification {
  padding: 24px;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.page-header h2 {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
}
.stats-row {
  display: flex;
  gap: 12px;
}
.stat-badge {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}
.stat-badge.pending {
  background: #fff3cd;
  color: #856404;
}
.table-container {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th {
  text-align: left;
  padding: 14px 16px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #6b7280;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}
td {
  padding: 14px 16px;
  font-size: 14px;
  border-bottom: 1px solid #f3f4f6;
}
.order-id {
  font-weight: 600;
  font-family: monospace;
}
.receipt-link {
  color: #2563eb;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.receipt-link:hover {
  text-decoration: underline;
}
.actions {
  display: flex;
  gap: 8px;
}
.btn {
  padding: 6px 14px;
  border-radius: 8px;
  border: none;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.btn-approve {
  background: #d1fae5;
  color: #065f46;
}
.btn-approve:hover:not(:disabled) {
  background: #a7f3d0;
}
.btn-reject {
  background: #fee2e2;
  color: #991b1b;
}
.btn-reject:hover:not(:disabled) {
  background: #fecaca;
}
.status-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}
.status-badge.approved {
  background: #d1fae5;
  color: #065f46;
}
.status-badge.rejected {
  background: #fee2e2;
  color: #991b1b;
}
.empty-state,
.loading-state {
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
}
.empty-state i {
  font-size: 48px;
  margin-bottom: 12px;
  color: #d1d5db;
}
.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e5e7eb;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  margin: 0 auto 12px;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.text-muted {
  color: #9ca3af;
}
</style>

