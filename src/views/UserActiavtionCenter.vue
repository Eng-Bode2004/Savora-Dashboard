<template>
  <div class="activate-page">
    <!-- â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• PAGE HEADER -->
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">User Management</div>
        <h1 class="page-title">User Verification Center</h1>
        <p class="page-subtitle">
          Review shop registrations and delivery drivers, verify documents (ID,
          tax record, tax card), check service zones, and manage account status.
        </p>
      </div>
      <div class="header-stats">
        <div class="hstat">
          <span class="hstat-num" style="color: var(--brand)">{{
            users.length
          }}</span>
          <span class="hstat-label">Total</span>
        </div>
        <div class="hstat-divider"></div>
        <div class="hstat">
          <span class="hstat-num" style="color: var(--warning)">{{
            pendingCount
          }}</span>
          <span class="hstat-label">Pending</span>
        </div>
        <div class="hstat-divider"></div>
        <div class="hstat">
          <span class="hstat-num" style="color: var(--success)">{{
            activeCount
          }}</span>
          <span class="hstat-label">Approved</span>
        </div>
        <div class="hstat-divider"></div>
        <div class="hstat">
          <span class="hstat-num" style="color: var(--danger)">{{
            suspendedCount
          }}</span>
          <span class="hstat-label">Suspended</span>
        </div>
        <div class="hstat-divider"></div>
        <div class="hstat">
          <span class="hstat-num" style="color: var(--danger)">{{
            rejectedCount
          }}</span>
          <span class="hstat-label">Rejected</span>
        </div>
      </div>
    </div>

    <!-- â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• FILTER / SEARCH BAR -->
    <div class="pcard filter-card">
      <div class="pcard-body" style="padding: 16px 20px">
        <div class="filter-row">
          <div class="field-icon-wrap search-wrap">
            <i class="field-icon bi bi-search"></i>
            <input
              class="field-input"
              type="text"
              v-model="searchQuery"
              placeholder="Search by name or email..."
            />
          </div>

          <!-- Status tabs -->
          <div class="filter-tabs">
            <button
              v-for="tab in statusTabs"
              :key="tab.value"
              class="filter-tab"
              :class="{ active: filterStatus === tab.value }"
              @click="filterStatus = tab.value"
            >
              {{ tab.label }}
              <span class="tab-count">{{ tab.count }}</span>
            </button>
          </div>

          <div class="filter-divider"></div>

          <!-- Account-type tabs -->
          <div class="filter-tabs">
            <button
              v-for="tab in typeTabs"
              :key="tab.value"
              class="filter-tab"
              :class="{ active: filterType === tab.value }"
              @click="filterType = tab.value"
            >
              <i :class="tab.icon" style="font-size: 0.8rem"></i>
              {{ tab.label }}
              <span class="tab-count">{{ tab.count }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• MAIN TABLE -->
    <div class="pcard">
      <div class="pcard-body no-pad">
        <!-- Loading skeleton -->
        <div v-if="loading" style="padding: 16px">
          <div
            v-for="n in 5"
            :key="n"
            style="
              display: flex;
              align-items: center;
              gap: 14px;
              margin-bottom: 18px;
            "
          >
            <div
              class="skeleton"
              style="
                width: 42px;
                height: 42px;
                border-radius: 50%;
                flex-shrink: 0;
              "
            ></div>
            <div class="skeleton" style="height: 13px; width: 160px"></div>
            <div
              class="skeleton"
              style="height: 22px; width: 60px; border-radius: 99px"
            ></div>
            <div class="skeleton" style="height: 13px; width: 90px"></div>
            <div
              class="skeleton"
              style="height: 22px; width: 80px; border-radius: 99px"
            ></div>
            <div
              class="skeleton"
              style="height: 28px; width: 120px; margin-left: auto"
            ></div>
          </div>
        </div>

        <!-- Empty state -->
        <div v-else-if="filteredUsers.length === 0" class="empty-state">
          <div class="empty-state-icon"><i class="bi bi-person-x"></i></div>
          <h6>No users found</h6>
          <p>Try adjusting your search or filter criteria.</p>
        </div>

        <!-- Table -->
        <div v-else class="table-responsive">
          <table class="premium-table chiefs-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Account Type</th>
                <th>Region</th>
                <th>Submission Date</th>
                <th>Verification Status</th>
                <th style="text-align: right; padding-right: 20px">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="user in filteredUsers"
                :key="user.id"
                class="chief-row"
              >
                <!-- User -->
                <td>
                  <div class="profile-cell">
                    <div class="avatar avatar-lg">
                      {{ getInitials(user.name) }}
                    </div>
                    <div class="profile-info">
                      <span class="profile-name">{{ user.name }}</span>
                      <span class="profile-email">{{ user.email }}</span>
                    </div>
                  </div>
                </td>

                <!-- Account Type -->
                <td>
                  <span
                    class="badge-pill"
                    :class="
                      user.accountType === 'chef'
                        ? 'badge-type-chef'
                        : 'badge-type-driver'
                    "
                  >
                    <i
                      :class="
                        user.accountType === 'chef'
                          ? 'bi bi-shop'
                          : 'bi bi-truck'
                      "
                    ></i>
                    {{ user.accountType === "chef" ? "Shop" : "Driver" }}
                  </span>
                </td>

                <!-- Region -->
                <td>
                  <span class="region-text">
                    <i
                      class="bi bi-geo-alt"
                      style="color: var(--text-muted); margin-right: 4px"
                    ></i>
                    {{ user.region || "—" }}
                  </span>
                </td>

                <!-- Submission Date -->
                <td>
                  <span class="date-text">{{
                    formatDate(user.submittedAt)
                  }}</span>
                </td>

                <!-- Status -->
                <td>
                  <span :class="['badge-pill', getStatusClass(user.status)]">
                    <i :class="getStatusIcon(user.status)"></i>
                    {{ capitalize(user.status) }}
                  </span>
                </td>

                <!-- Actions -->
                <td>
                  <div class="action-cell">
                    <button class="btn-action view" @click="openDetails(user)">
                      <i class="bi bi-eye"></i>
                      <span>Review</span>
                    </button>

                    <div class="action-menu">
                      <button
                        class="btn-icon-sq menu-trigger"
                        @click.stop="toggleActionMenu(user.id)"
                      >
                        <i class="bi bi-three-dots"></i>
                      </button>

                      <transition name="menu-fade">
                        <div
                          v-if="activeMenu === user.id"
                          class="action-dropdown"
                        >
                          <button
                            v-if="user.status !== 'active'"
                            class="dropdown-item success"
                            @click="updateStatus(user.id, 'active')"
                          >
                            <i class="bi bi-check-circle"></i>
                            Approve Account
                          </button>

                          <button
                            v-if="user.status === 'pending'"
                            class="dropdown-item danger"
                            @click="openRejectDialog(user)"
                          >
                            <i class="bi bi-x-circle"></i>
                            Reject Account
                          </button>

                          <button
                            v-if="user.status === 'active'"
                            class="dropdown-item warning"
                            @click="updateStatus(user.id, 'suspended')"
                          >
                            <i class="bi bi-pause-circle"></i>
                            Suspend Account
                          </button>

                          <div class="dropdown-divider"></div>

                          <button
                            class="dropdown-item danger"
                            @click="confirmDeleteUser(user)"
                          >
                            <i class="bi bi-trash"></i>
                            Delete Account
                          </button>
                        </div>
                      </transition>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• DETAILS MODAL (SHARED) -->
    <teleport to="body">
      <transition name="modal-fade">
        <div
          v-if="showDetailsModal && selectedUser"
          class="details-backdrop"
          @click.self="showDetailsModal = false"
        >
          <div class="details-modal">
            <!-- Modal Header -->
            <div class="details-header">
              <div class="details-header-left">
                <div class="avatar avatar-xl">
                  {{ getInitials(selectedUser.name) }}
                </div>
                <div>
                  <h4 class="details-name">{{ selectedUser.name }}</h4>
                  <div class="details-meta">
                    <span
                      class="badge-pill"
                      :class="
                        selectedUser.accountType === 'chef'
                          ? 'badge-type-chef'
                          : 'badge-type-driver'
                      "
                    >
                      <i
                        :class="
                          selectedUser.accountType === 'chef'
                            ? 'bi bi-shop'
                            : 'bi bi-truck'
                        "
                      ></i>
                      {{
                        selectedUser.accountType === "chef" ? "Shop" : "Driver"
                      }}
                    </span>
                    <span
                      :class="[
                        'badge-pill',
                        getStatusClass(selectedUser.status),
                      ]"
                      style="margin-left: 8px"
                    >
                      <i :class="getStatusIcon(selectedUser.status)"></i>
                      {{ capitalize(selectedUser.status) }}
                    </span>
                  </div>
                </div>
              </div>
              <button class="modal-close-btn" @click="showDetailsModal = false">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>

            <!-- Modal Body -->
            <div class="details-body">
              <!-- â”€â”€ Personal Info (both types) â”€â”€ -->
              <div class="details-section">
                <div class="section-title-row">
                  <i class="bi bi-person-fill section-icon"></i>
                  <h6 class="section-heading">Personal Information</h6>
                </div>
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-label">Full Name</span>
                    <span class="info-value">{{ selectedUser.name }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Email</span>
                    <span class="info-value">{{ selectedUser.email }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Phone</span>
                    <span class="info-value">{{ selectedUser.phone }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Submission Date</span>
                    <span class="info-value">{{
                      formatDate(selectedUser.submittedAt)
                    }}</span>
                  </div>
                </div>
              </div>

              <!-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ CHEF-SPECIFIC â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
              <template v-if="selectedUser.accountType === 'chef'">
                <!-- Shop Information -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-shop section-icon"></i>
                    <h6 class="section-heading">Shop Information</h6>
                  </div>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="info-label">Shop Name</span>
                      <span class="info-value">{{
                        selectedUser.shopName || selectedUser.name
                      }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Owner</span>
                      <span class="info-value">{{ selectedUser.name }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Phone</span>
                      <span class="info-value">{{
                        selectedUser.phone || "—"
                      }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Category</span>
                      <span class="info-value">{{
                        selectedUser.categoryName || "—"
                      }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Subcategory</span>
                      <span class="info-value">{{
                        selectedUser.subcategoryName || "—"
                      }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Submitted</span>
                      <span class="info-value">{{
                        formatDate(selectedUser.submittedAt)
                      }}</span>
                    </div>
                  </div>
                </div>

                <!-- Verification Steps -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-list-check section-icon"></i>
                    <h6 class="section-heading">Verification Steps</h6>
                  </div>
                  <p
                    v-if="selectedUser.accountType === 'chef'"
                    class="steps-hint"
                  >
                    <i class="bi bi-hand-index"></i> Tap the steps with wrong
                    details, then click <strong>Request Changes</strong> so the
                    shop owner resends them.
                  </p>
                  <div class="steps-grid">
                    <div
                      v-for="step in selectedUser.steps"
                      :key="step.key"
                      class="step-pill"
                      :class="[
                        'step-' + step.status,
                        { selected: selectedStepKeys.includes(step.key) },
                      ]"
                      style="cursor: pointer"
                      @click="
                        selectedUser.accountType === 'chef' &&
                          toggleStepSelection(step.key)
                      "
                    >
                      <i :class="getStepIcon(step.status)"></i>
                      <span class="step-name">{{ step.label }}</span>
                      <span class="step-status">{{
                        capitalize(step.status)
                      }}</span>
                    </div>
                  </div>
                </div>

                <!-- Verification Documents -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-file-earmark-check-fill section-icon"></i>
                    <h6 class="section-heading">Verification Documents</h6>
                  </div>
                  <div class="docs-grid">
                    <div
                      class="doc-card"
                      v-for="doc in chefDocuments"
                      :key="doc.key"
                    >
                      <div
                        class="doc-preview"
                        @click="
                          openImagePreview(selectedUser.documents?.[doc.key])
                        "
                      >
                        <img
                          v-if="selectedUser.documents?.[doc.key]"
                          :src="selectedUser.documents[doc.key]"
                          :alt="doc.label"
                        />
                        <div v-else class="doc-placeholder">
                          <i class="bi bi-image"></i>
                        </div>
                        <div class="doc-overlay">
                          <i class="bi bi-zoom-in"></i>
                        </div>
                      </div>
                      <span class="doc-label">{{ doc.label }}</span>
                    </div>
                  </div>
                </div>

                <!-- Submitted Dishes -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-egg-fried section-icon"></i>
                    <h6 class="section-heading">Submitted Dishes</h6>
                  </div>
                  <div
                    v-if="!selectedUser.dishes?.length"
                    class="empty-state"
                    style="padding: 30px 0"
                  >
                    <div class="empty-state-icon">
                      <i class="bi bi-egg-fried"></i>
                    </div>
                    <h6>Items Can Make</h6>
                    <p v-if="selectedUser.preferredDishes?.length > 0">
                      {{ selectedUser.preferredDishes.length }} dish{{
                        selectedUser.preferredDishes.length > 1 ? "es" : ""
                      }}
                      selected
                    </p>
                    <p v-else>
                      Status:
                      {{ selectedUser._profile?.Products_Status || "pending" }}
                    </p>
                  </div>
                  <div v-else class="dishes-grid">
                    <div
                      class="dish-card"
                      v-for="dish in selectedUser.dishes"
                      :key="dish.id"
                    >
                      <div class="dish-image-wrap">
                        <img
                          v-if="dish.image"
                          :src="dish.image"
                          :alt="dish.name"
                          class="dish-image"
                        />
                        <div v-else class="dish-image-placeholder">
                          <i class="bi bi-egg-fried"></i>
                        </div>
                        <span
                          class="dish-status-badge"
                          :class="getDishStatusClass(dish.status)"
                        >
                          {{ capitalize(dish.status) }}
                        </span>
                      </div>
                      <div class="dish-body">
                        <h6 class="dish-name">{{ dish.name }}</h6>
                        <p class="dish-desc">{{ dish.description }}</p>
                        <div class="dish-footer">
                          <span class="dish-price"
                            >${{ dish.price?.toFixed(2) }}</span
                          >
                          <div class="dish-actions">
                            <button
                              class="btn-action approve btn-xs"
                              @click="updateDishStatus(dish, 'approved')"
                              :disabled="dish.status === 'approved'"
                            >
                              <i class="bi bi-check-lg"></i> Approve
                            </button>
                            <button
                              class="btn-action reject btn-xs"
                              @click="updateDishStatus(dish, 'rejected')"
                              :disabled="dish.status === 'rejected'"
                            >
                              <i class="bi bi-x-lg"></i> Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Shop Cover -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-images section-icon"></i>
                    <h6 class="section-heading">Shop Cover</h6>
                  </div>
                  <div class="docs-grid">
                    <div class="doc-card doc-card-wide">
                      <div
                        class="doc-preview"
                        @click="openImagePreview(selectedUser.shopCover)"
                      >
                        <img
                          v-if="selectedUser.shopCover"
                          :src="selectedUser.shopCover"
                          alt="Shop Cover"
                        />
                        <div v-else class="doc-placeholder">
                          <i class="bi bi-image"></i>
                        </div>
                        <div class="doc-overlay">
                          <i class="bi bi-zoom-in"></i>
                        </div>
                      </div>
                      <span class="doc-label">Shop Cover</span>
                    </div>
                  </div>
                </div>

                <!-- Address Information -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-geo-alt-fill section-icon"></i>
                    <h6 class="section-heading">Address Information</h6>
                  </div>

                  <div v-if="selectedUser.addresses?.length" class="addr-list">
                    <div
                      v-for="(addr, i) in selectedUser.addresses"
                      :key="addr._id || i"
                      class="addr-card"
                    >
                      <div class="addr-main">
                        <span class="addr-line1">
                          <i class="bi bi-geo-alt"></i>
                          {{ addr.street || "—"
                          }}<template v-if="addr.city"
                            >, {{ addr.city }}</template
                          ><template v-if="addr.governorate"
                            >, {{ addr.governorate }}</template
                          >
                        </span>
                        <span class="addr-line2">
                          {{ addr.country || "" }}
                          <template v-if="addr.building_Number"
                            >· Building {{ addr.building_Number }}</template
                          >
                          <template v-if="addr.floor">
                            · Floor {{ addr.floor }}</template
                          >
                          <template v-if="addr.apartment">
                            · Apt {{ addr.apartment }}</template
                          >
                        </span>
                      </div>
                      <span v-if="addr.zoneName" class="badge-pill zone-badge">
                        <i class="bi bi-geo"></i>
                        Zone: {{ addr.zoneName }}
                        <small v-if="zoneFeeText(addr.zoneId)"
                          >({{ zoneFeeText(addr.zoneId) }})</small
                        >
                      </span>
                      <span v-else class="badge-pill badge-pending">
                        <i class="bi bi-question-circle"></i> No zone
                      </span>
                    </div>
                  </div>
                  <div v-else class="info-grid">
                    <div class="info-item info-full">
                      <span class="info-label">Shop Address (text)</span>
                      <span class="info-value">{{
                        selectedUser.shopAddressText || "—"
                      }}</span>
                    </div>
                  </div>
                </div>

                <!-- Payment Method -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-credit-card-2-front-fill section-icon"></i>
                    <h6 class="section-heading">Payment Method</h6>
                  </div>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="info-label">Provider</span>
                      <span class="info-value">{{
                        selectedUser.paymentMethod?.provider || "—"
                      }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Details</span>
                      <span class="info-value">{{
                        selectedUser.paymentMethod?.details || "—"
                      }}</span>
                    </div>
                  </div>
                </div>
              </template>

              <!-- â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ DRIVER-SPECIFIC â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
              <template v-if="selectedUser.accountType === 'driver'">
                <!-- Delivery Information -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-geo-alt-fill section-icon"></i>
                    <h6 class="section-heading">Delivery Information</h6>
                  </div>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="info-label">Delivery Region</span>
                      <span class="info-value">{{ selectedUser.region }}</span>
                    </div>
                  </div>
                </div>

                <!-- Vehicle Information -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-truck section-icon"></i>
                    <h6 class="section-heading">Vehicle Information</h6>
                  </div>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="info-label">Vehicle Type</span>
                      <span class="info-value">{{
                        selectedUser.vehicle?.type
                      }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Vehicle Model</span>
                      <span class="info-value">{{
                        selectedUser.vehicle?.model
                      }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">License Number</span>
                      <span class="info-value license-plate">{{
                        selectedUser.vehicle?.licenseNumber
                      }}</span>
                    </div>
                  </div>
                </div>

                <!-- Driver Documents -->
                <div class="details-section">
                  <div class="section-title-row">
                    <i class="bi bi-file-earmark-check-fill section-icon"></i>
                    <h6 class="section-heading">Uploaded Documents</h6>
                  </div>
                  <div class="docs-grid">
                    <div
                      class="doc-card"
                      v-for="doc in driverDocuments"
                      :key="doc.key"
                    >
                      <div
                        class="doc-preview"
                        @click="
                          openImagePreview(selectedUser.documents?.[doc.key])
                        "
                      >
                        <img
                          v-if="selectedUser.documents?.[doc.key]"
                          :src="selectedUser.documents[doc.key]"
                          :alt="doc.label"
                        />
                        <div v-else class="doc-placeholder">
                          <i class="bi bi-image"></i>
                        </div>
                        <div class="doc-overlay">
                          <i class="bi bi-zoom-in"></i>
                        </div>
                      </div>
                      <span class="doc-label">{{ doc.label }}</span>
                    </div>
                  </div>
                </div>
              </template>
            </div>
            <!-- /details-body -->

            <!-- Modal Footer Actions -->
            <div class="details-footer">
              <button class="btn-ghost" @click="showDetailsModal = false">
                Close
              </button>
              <div class="footer-actions-right">
                <button
                  v-if="selectedStepKeys.length > 0"
                  class="btn-action request-changes"
                  @click="openStepRejectModal()"
                >
                  <i class="bi bi-arrow-counterclockwise"></i>
                  Request Changes ({{ selectedStepKeys.length }} step{{
                    selectedStepKeys.length > 1 ? "s" : ""
                  }})
                </button>
                <button
                  v-if="selectedUser.status !== 'active'"
                  class="btn-action approve"
                  @click="updateStatusFromModal('active')"
                >
                  <i class="bi bi-check-lg"></i> Approve Account
                </button>
                <button
                  v-if="selectedUser.status === 'pending'"
                  class="btn-action reject"
                  @click="openRejectDialogFromModal()"
                >
                  <i class="bi bi-x-lg"></i> Reject Account
                </button>
                <button
                  v-if="selectedUser.status === 'active'"
                  class="btn-action suspend"
                  @click="updateStatusFromModal('suspended')"
                >
                  <i class="bi bi-pause-fill"></i> Suspend Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </teleport>

    <!-- â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• IMAGE PREVIEW LIGHTBOX -->
    <teleport to="body">
      <transition name="modal-fade">
        <div
          v-if="previewImageUrl"
          class="lightbox-backdrop"
          @click="previewImageUrl = null"
        >
          <div class="lightbox-inner">
            <button class="lightbox-close" @click="previewImageUrl = null">
              <i class="bi bi-x-lg"></i>
            </button>
            <img
              :src="previewImageUrl"
              class="lightbox-img"
              alt="Document preview"
            />
          </div>
        </div>
      </transition>
    </teleport>

    <!-- â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• REJECT REASON MODAL -->
    <teleport to="body">
      <transition name="modal-fade">
        <div
          v-if="showRejectModal"
          class="details-backdrop"
          @click.self="showRejectModal = false"
        >
          <div class="reject-modal">
            <div
              class="details-header"
              style="
                border-bottom: 1px solid var(--border);
                padding-bottom: 16px;
              "
            >
              <div class="details-header-left">
                <div
                  class="confirm-icon icon-danger"
                  style="
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.2rem;
                  "
                >
                  <i class="bi bi-x-circle-fill"></i>
                </div>
                <div>
                  <h5
                    style="
                      margin: 0;
                      font-family: var(--font-display);
                      font-size: 1.1rem;
                      color: var(--text-primary);
                    "
                  >
                    Reject Account
                  </h5>
                  <p
                    style="
                      margin: 0;
                      font-size: 0.8rem;
                      color: var(--text-muted);
                    "
                  >
                    {{ userToReject?.name }}
                  </p>
                </div>
              </div>
              <button class="modal-close-btn" @click="showRejectModal = false">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
            <div style="padding: 20px 24px">
              <p
                style="
                  font-size: 0.875rem;
                  color: var(--text-secondary);
                  margin-bottom: 14px;
                "
              >
                Please provide a rejection reason. This will be recorded and may
                be communicated to the user.
              </p>
              <div class="field-group">
                <label class="field-label"
                  >Rejection Reason
                  <span style="color: var(--danger)">*</span></label
                >
                <textarea
                  class="field-input field-textarea"
                  v-model="rejectionReason"
                  :class="{
                    'is-invalid': rejectSubmitted && !rejectionReason.trim(),
                  }"
                  rows="4"
                  placeholder="e.g. Incomplete documents, invalid ID, blurry photo..."
                ></textarea>
                <div
                  v-if="rejectSubmitted && !rejectionReason.trim()"
                  class="invalid-msg"
                >
                  Rejection reason is required.
                </div>
              </div>
            </div>
            <div
              style="
                padding: 16px 24px 20px;
                border-top: 1px solid var(--border);
                display: flex;
                gap: 10px;
                justify-content: flex-end;
              "
            >
              <button class="btn-ghost" @click="showRejectModal = false">
                Cancel
              </button>
              <button
                class="btn-action reject"
                style="padding: 9px 20px"
                @click="executeReject"
              >
                <i class="bi bi-x-lg"></i> Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      </transition>
    </teleport>

    <!-- â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• REQUEST CHANGES (STEPS) MODAL -->
    <teleport to="body">
      <transition name="modal-fade">
        <div
          v-if="showStepRejectModal"
          class="details-backdrop"
          @click.self="showStepRejectModal = false"
        >
          <div class="reject-modal">
            <div
              class="details-header"
              style="
                border-bottom: 1px solid var(--border);
                padding-bottom: 16px;
              "
            >
              <div class="details-header-left">
                <div
                  class="confirm-icon icon-warn"
                  style="
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.2rem;
                  "
                >
                  <i class="bi bi-arrow-counterclockwise"></i>
                </div>
                <div>
                  <h5
                    style="
                      margin: 0;
                      font-family: var(--font-display);
                      font-size: 1.1rem;
                      color: var(--text-primary);
                    "
                  >
                    Request Changes
                  </h5>
                  <p
                    style="
                      margin: 0;
                      font-size: 0.8rem;
                      color: var(--text-muted);
                    "
                  >
                    {{ selectedUser?.name }}
                  </p>
                </div>
              </div>
              <button
                class="modal-close-btn"
                @click="showStepRejectModal = false"
              >
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
            <div style="padding: 20px 24px">
              <p
                style="
                  font-size: 0.875rem;
                  color: var(--text-secondary);
                  margin-bottom: 14px;
                "
              >
                The shop owner will be asked to resend these steps:
              </p>
              <div class="steps-grid" style="margin-bottom: 16px">
                <span
                  v-for="key in selectedStepKeys"
                  :key="key"
                  class="step-pill step-rejected"
                >
                  <i class="bi bi-arrow-repeat"></i>
                  <span class="step-name">{{ _stepLabel(key) }}</span>
                </span>
              </div>
              <div class="field-group">
                <label class="field-label"
                  >What is wrong?
                  <span style="color: var(--danger)">*</span></label
                >
                <textarea
                  class="field-input field-textarea"
                  v-model="stepRejectionNote"
                  :class="{
                    'is-invalid':
                      stepRejectSubmitted && !stepRejectionNote.trim(),
                  }"
                  rows="4"
                  placeholder="e.g. National ID photo is blurry, please retake it..."
                ></textarea>
                <div
                  v-if="stepRejectSubmitted && !stepRejectionNote.trim()"
                  class="invalid-msg"
                >
                  Please describe what needs to be fixed.
                </div>
              </div>
            </div>
            <div
              style="
                padding: 16px 24px 20px;
                border-top: 1px solid var(--border);
                display: flex;
                gap: 10px;
                justify-content: flex-end;
              "
            >
              <button class="btn-ghost" @click="showStepRejectModal = false">
                Cancel
              </button>
              <button
                class="btn-action request-changes"
                style="padding: 9px 20px"
                @click="submitStepRejection"
              >
                <i class="bi bi-send"></i> Send Request
              </button>
            </div>
          </div>
        </div>
      </transition>
    </teleport>

    <!-- â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• DELETE CONFIRM -->
    <ConfirmDialog
      :visible="showDeleteConfirm"
      title="Delete Account"
      :message="`Permanently delete ${
        userToDelete ? userToDelete.name : 'this'
      }'s account? This action cannot be undone.`"
      type="danger"
      confirmText="Delete"
      confirmIcon="bi bi-trash"
      @confirm="executeDeleteUser"
      @cancel="showDeleteConfirm = false"
    />
  </div>
</template>

<script>
import axios from "axios";
import store from "@/store";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

/* --- --- */
const DOC_IMG = "https://placehold.co/400x260/eae6df/a39d97?text=Document";

export default {
  name: "ActivateChiefs",
  components: { ConfirmDialog },

  data() {
    return {
      /* --- --- */
      searchQuery: "",
      filterStatus: "all",
      filterType: "all",
      loading: false,

      /* --- --- */
      showDetailsModal: false,
      selectedUser: null,
      previewImageUrl: null,
      activeMenu: null,
      /* --- --- */
      showRejectModal: false,
      userToReject: null,
      rejectionReason: "",
      rejectSubmitted: false,
      rejectFromModal: false,

      /* --- step-level change requests --- */
      selectedStepKeys: [],
      showStepRejectModal: false,
      stepRejectionNote: "",
      stepRejectSubmitted: false,

      /* --- --- */
      showDeleteConfirm: false,
      userToDelete: null,

      /* --- --- */
      chefDocuments: [
        { key: "nationalIdFront", label: "National ID Front" },
        { key: "nationalIdBack", label: "National ID Back" },
        { key: "taxRecord", label: "Tax Record" },
        { key: "taxCard", label: "Tax Card" },
      ],
      driverDocuments: [
        { key: "nationalIdFront", label: "National ID Front" },
        { key: "nationalIdBack", label: "National ID Back" },
        { key: "driverLicense", label: "Driver License" },
        { key: "vehicleRegistration", label: "Vehicle Registration" },
        { key: "vehiclePhoto", label: "Vehicle Photo" },
      ],

      /* --- */
      zoneMap: {},
      categoryMap: {},
      subcategoryMap: {},

      /* --- --- */
      chefApi: "/api/v2/shop-owner-profile/",
      driverApi: "/api/v2/driver-profile/",

      /* --- --- */
      users: [],
    };
  },

  mounted() {
    this.fetchUsers();
    document.addEventListener("click", this.closeActionMenu);
  },

  beforeUnmount() {
    document.removeEventListener("click", this.closeActionMenu);
  },

  watch: {
    // keep names in sync if maps loaded after mapping
    zoneMap() {
      this.users.forEach((u) => this._applyZoneNames(u));
    },
  },

  computed: {
    filteredUsers() {
      return this.users.filter((u) => {
        const q = this.searchQuery.toLowerCase();
        const matchSearch =
          u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
        const matchStatus =
          this.filterStatus === "all" || u.status === this.filterStatus;
        const matchType =
          this.filterType === "all" || u.accountType === this.filterType;
        return matchSearch && matchStatus && matchType;
      });
    },
    pendingCount() {
      return this.users.filter((u) => u.status === "pending").length;
    },
    activeCount() {
      return this.users.filter((u) => u.status === "active").length;
    },
    suspendedCount() {
      return this.users.filter((u) => u.status === "suspended").length;
    },
    rejectedCount() {
      return this.users.filter((u) => u.status === "rejected").length;
    },
    chefCount() {
      return this.users.filter((u) => u.accountType === "chef").length;
    },
    driverCount() {
      return this.users.filter((u) => u.accountType === "driver").length;
    },

    statusTabs() {
      return [
        { value: "all", label: "All", count: this.users.length },
        { value: "pending", label: "Pending", count: this.pendingCount },
        { value: "active", label: "Approved", count: this.activeCount },
        { value: "suspended", label: "Suspended", count: this.suspendedCount },
        { value: "rejected", label: "Rejected", count: this.rejectedCount },
      ];
    },
    typeTabs() {
      return [
        {
          value: "all",
          label: "All Users",
          icon: "bi bi-people-fill",
          count: this.users.length,
        },
        {
          value: "chef",
          label: "Shops",
          icon: "bi bi-shop",
          count: this.chefCount,
        },
        {
          value: "driver",
          label: "Drivers",
          icon: "bi bi-truck",
          count: this.driverCount,
        },
      ];
    },
  },

  methods: {
    toggleActionMenu(id) {
      this.activeMenu = this.activeMenu === id ? null : id;
    },

    closeActionMenu() {
      this.activeMenu = null;
    },

    /* --- --- */
    _statusMap(status) {
      const map = {
        pending_review: "pending",
        approved: "active",
        rejected: "rejected",
        not_submitted: "pending",
      };
      return map[status] || "pending";
    },

    _stepLabel(key) {
      const labels = {
        Address_Status: "Address",
        Shop_Info_Status: "Shop Info",
        National_ID_Status: "National ID",
        Tax_Record_Status: "Tax Record",
        Tax_Card_Status: "Tax Card",
        Payment_Method_Status: "Payout Method",
        Products_Status: "Products",
        Commercial_Register_Status: "Commercial Register",
      };
      return labels[key] || key;
    },

    _mapChefProfile(p) {
      const dishItems = (p.preferredDishes || []).map((pref) => ({
        id: pref.dish_id || pref._id,
        name: pref.dish_name || "Dish",
        description: "",
        price: 0,
        status: "approved",
        image: null,
        _dishId: pref.dish_id,
      }));
      const stepKeys = [
        "Address_Status",
        "Shop_Info_Status",
        "National_ID_Status",
        "Tax_Record_Status",
        "Tax_Card_Status",
        "Payment_Method_Status",
      ];
      return {
        id: p._id || p.id,
        name: p.name || "Unknown",
        email: p.email || "",
        phone: p.phone || "",
        accountType: "chef",
        status: this._statusMap(p.Verification_Status),
        verificationStatus: p.Verification_Status || "not_submitted",
        rejectionReason: p.Rejection_Reason || "",
        region: "",
        submittedAt: p.createdAt ? p.createdAt.split("T")[0] : "",
        shopName: p.shop_name || p.name || "",
        shopCover: p.shop_cover || null,
        shopAddressText: p.shop_address || "",
        categoryName: this.categoryMap[p.Category_id] || "",
        subcategoryName: this.subcategoryMap[p.Subcategory_id] || "",
        steps: stepKeys.map((k) => ({
          key: k,
          label: this._stepLabel(k),
          status: p[k] || "pending",
        })),
        documents: {
          nationalIdFront: p.National_ID_Front || null,
          nationalIdBack: p.National_ID_Back || null,
          taxRecord: p.Tax_Record || null,
          taxCard: p.Tax_Card || null,
        },
        paymentMethod: p.Payment_Method || null,
        addresses: [],
        dishes: dishItems,
        preferredDishes: p.preferredDishes || [],
        _profile: p,
      };
    },

    _mapDriverProfile(p) {
      return {
        id: p._id || p.id,
        name: p.name || "Unknown",
        email: p.email || "",
        phone: p.phone || "",
        accountType: "driver",
        status: this._statusMap(p.Verification_Status),
        region: "Local",
        submittedAt: p.createdAt ? p.createdAt.split("T")[0] : "",
        vehicle: {
          type: p.vehicle?.type || "",
          model: p.vehicle?.model || "",
          licenseNumber: p.vehicle?.plate || "",
        },
        documents: {
          nationalIdFront: p.documents?.id_front || DOC_IMG,
          nationalIdBack: p.documents?.id_back || DOC_IMG,
          driverLicense: p.license?.front_image || DOC_IMG,
          vehicleRegistration: p.license?.vehicle_license_image || DOC_IMG,
          vehiclePhoto: p.vehicle?.image || DOC_IMG,
        },
        _profile: p,
      };
    },

    /* --- --- */
    async fetchUsers() {
      this.loading = true;

      await this._loadShopMeta();

      try {
        const [chefRes, driverRes] = await Promise.all([
          axios.get(this.chefApi).catch(() => ({ data: { profiles: [] } })),
          axios.get(this.driverApi).catch(() => ({ data: { profiles: [] } })),
        ]);
        const chefs = (chefRes.data?.profiles || []).map(this._mapChefProfile);
        const drivers = (driverRes.data?.profiles || []).map(
          this._mapDriverProfile
        );
        this.users = [...chefs, ...drivers];

        // resolve addresses + zone names for shops in the background
        chefs.forEach((u) => this._resolveChefExtras(u));
      } catch {
        this.users = [];
      }

      this.loading = false;
    },

    /* --- */
    async _loadShopMeta() {
      const pickList = (d) =>
        d?.response || d?.zones || d?.categories || d?.subcategories || [];

      try {
        const [zRes, cRes, sRes] = await Promise.all([
          axios.get("/api/v1/az").catch(() => ({ data: {} })),
          axios.get("/api/v1/categories").catch(() => ({ data: {} })),
          axios.get("/api/v1/subcategories").catch(() => ({ data: {} })),
        ]);

        const zMap = {};
        pickList(zRes.data).forEach((z) => {
          zMap[z._id] = z;
        });
        this.zoneMap = zMap;

        const cMap = {};
        pickList(cRes.data).forEach((c) => {
          const name =
            c.english_name ||
            c.en_name ||
            c.name ||
            (c.names && (c.names.en || c.names.english)) ||
            "";
          cMap[c._id] = name;
        });
        this.categoryMap = cMap;

        const sMap = {};
        pickList(sRes.data).forEach((s) => {
          const name =
            s.english_name ||
            s.en_name ||
            s.name ||
            (s.names && (s.names.en || s.names.english)) ||
            "";
          sMap[s._id] = name;
        });
        this.subcategoryMap = sMap;

        // fill names for users already mapped
        this.users.forEach((u) => {
          if (u.accountType === "chef" && u._profile) {
            u.categoryName =
              this.categoryMap[u._profile.Category_id] || u.categoryName;
            u.subcategoryName =
              this.subcategoryMap[u._profile.Subcategory_id] ||
              u.subcategoryName;
          }
        });
      } catch {
        /* meta is best-effort */
      }
    },

    /* --- */
    _zoneById(zoneId) {
      return this.zoneMap[zoneId] || null;
    },

    zoneFeeText(zoneId) {
      const z = this._zoneById(zoneId);
      if (!z) return "";
      return `fees ${z.delivery_lowest_fee_base ?? "?"}–${
        z.delivery_highest_fee_base ?? "?"
      } EGP`;
    },

    _applyZoneNames(user) {
      if (user.accountType !== "chef") return;
      let primaryZoneName = "";
      (user.addresses || []).forEach((a) => {
        const z = this._zoneById(a.zone_id);
        a.zoneId = a.zone_id;
        a.zoneName = z ? z.name : "";
        if (!primaryZoneName && z) primaryZoneName = z.name;
      });
      if (primaryZoneName) user.region = primaryZoneName;
    },

    /* --- */
    async _resolveChefExtras(user) {
      try {
        const res = await axios.get("/api/v1/address/", {
          params: { Profile_id: user.id },
        });
        user.addresses = res.data?.addresses || [];
        this._applyZoneNames(user);
      } catch {
        user.addresses = [];
      }
    },

    getStepIcon(status) {
      return (
        {
          verified: "bi bi-check-circle-fill",
          pending: "bi bi-hourglass-split",
          in_progress: "bi bi-arrow-repeat",
          rejected: "bi bi-x-circle-fill",
        }[status] || "bi bi-hourglass-split"
      );
    },

    /* --- --- */
    async updateStatus(id, newStatus) {
      const user = this.users.find((u) => u.id === id);
      if (!user) return;
      const oldStatus = user.status;
      user.status = newStatus;

      const label =
        {
          active: oldStatus === "suspended" ? "Reactivated" : "Approved",
          suspended: "Suspended",
          rejected: "Rejected",
        }[newStatus] || "Updated";
      const type =
        { active: "success", suspended: "warning", rejected: "error" }[
          newStatus
        ] || "success";

      store.showToast({
        type,
        title: `Account ${label}`,
        message: `${user.name} has been ${label.toLowerCase()} successfully.`,
      });

      try {
        if (user.accountType === "chef") {
          if (newStatus === "active") {
            await axios.patch(`${this.chefApi}${id}/approve-verification`);
          } else if (newStatus === "rejected") {
            const reason = user._rejectionReason || "";
            await axios.patch(`${this.chefApi}${id}/reject-verification`, {
              reason,
            });
          } else {
            await axios.patch(`/api/v1/users/${id}/status`, {
              status: newStatus,
            });
          }
        } else {
          // driver
          if (newStatus === "active") {
            await axios.patch(`${this.driverApi}${id}/verify`, {
              status: "approved",
            });
          } else if (newStatus === "rejected") {
            const reason = user._rejectionReason || "";
            await axios.patch(`${this.driverApi}${id}/verify`, {
              status: "rejected",
              rejectionReason: reason,
            });
          } else {
            await axios.patch(`${this.driverApi}${id}/verify`, {
              status: newStatus,
            });
          }
        }
      } catch {
        /* optimistic */
      }
    },

    updateStatusFromModal(newStatus) {
      if (!this.selectedUser) return;
      this.updateStatus(this.selectedUser.id, newStatus);
      // Keep modal open so admin can see updated badge
    },

    /* --- step-level change requests --- */
    toggleStepSelection(key) {
      if (this.selectedStepKeys.includes(key)) {
        this.selectedStepKeys = this.selectedStepKeys.filter((k) => k !== key);
      } else {
        this.selectedStepKeys = [...this.selectedStepKeys, key];
      }
    },
    openStepRejectModal() {
      this.stepRejectionNote = "";
      this.stepRejectSubmitted = false;
      this.showStepRejectModal = true;
    },
    async submitStepRejection() {
      this.stepRejectSubmitted = true;
      const user = this.selectedUser;
      if (!user || !this.selectedStepKeys.length) return;
      if (!this.stepRejectionNote.trim()) return;
      try {
        await axios.patch(`${this.chefApi}${user.id}/reject-steps`, {
          steps: this.selectedStepKeys,
          reason: this.stepRejectionNote.trim(),
        });
        user.steps.forEach((s) => {
          if (this.selectedStepKeys.includes(s.key)) s.status = "rejected";
        });
        user.status = "rejected";
        user.verificationStatus = "rejected";
        user.rejectionReason = this.stepRejectionNote.trim();
        store.showToast({
          type: "success",
          title: "Changes Requested",
          message: `${user.name} must resend ${this.selectedStepKeys.length} step(s).`,
        });
      } catch {
        store.showToast({
          type: "error",
          title: "Request Failed",
          message: "Could not send the change request. Please try again.",
        });
      }
      this.showStepRejectModal = false;
      this.selectedStepKeys = [];
    },

    /* --- --- */
    openRejectDialog(user) {
      this.userToReject = user;
      this.rejectionReason = "";
      this.rejectSubmitted = false;
      this.rejectFromModal = false;
      this.showRejectModal = true;
    },
    openRejectDialogFromModal() {
      this.userToReject = this.selectedUser;
      this.rejectionReason = "";
      this.rejectSubmitted = false;
      this.rejectFromModal = true;
      this.showRejectModal = true;
    },
    async executeReject() {
      this.rejectSubmitted = true;
      if (!this.rejectionReason.trim()) return;

      const user = this.userToReject;
      this.showRejectModal = false;

      // store reason so updateStatus passes it to the API
      user._rejectionReason = this.rejectionReason.trim();
      await this.updateStatus(user.id, "rejected");
    },

    /* --- --- */
    confirmDeleteUser(user) {
      this.userToDelete = user;
      this.showDeleteConfirm = true;
    },
    async executeDeleteUser() {
      this.showDeleteConfirm = false;
      if (!this.userToDelete) return;
      const { name, id, accountType } = this.userToDelete;
      this.userToDelete = null;
      try {
        const endpoint =
          accountType === "chef"
            ? `${this.chefApi}${id}`
            : `/api/v1/users/${id}`;
        await axios.delete(endpoint);
        this.users = this.users.filter((u) => u.id !== id);
        if (this.selectedUser?.id === id) this.showDetailsModal = false;
        store.showToast({
          type: "success",
          title: "Account Deleted",
          message: `${name}'s account has been permanently deleted.`,
        });
      } catch {
        store.showToast({
          type: "error",
          title: "Delete Failed",
          message: "Could not delete the account. Please try again.",
        });
      }
    },

    /* --- --- */
    openDetails(user) {
      this.selectedUser = user;
      this.selectedStepKeys = [];
      this.showDetailsModal = true;
      // resolve dish names if we have dish IDs from enriched profile
      if (user.accountType === "chef" && user.preferredDishes?.length > 0) {
        this._resolveDishNames(user);
      }
      // make sure address + zone data is present
      if (user.accountType === "chef" && !(user.addresses || []).length) {
        this._resolveChefExtras(user);
      }
    },

    async _resolveDishNames(user) {
      const dishIds = (user.preferredDishes || [])
        .map((p) => p.dish_id)
        .filter(Boolean);
      const dishes = await Promise.all(
        dishIds.map(async (dishId) => {
          try {
            const dRes = await axios.get(`/api/v1/dishes/${dishId}`);
            const d = dRes.data?.dish ?? dRes.data;
            return {
              id: dishId,
              name: d?.english_name || d?.name || "Dish",
              description: d?.english_description || d?.description || "",
              price: d?.price || 0,
              status: "approved",
              image: d?.image || null,
            };
          } catch {
            return {
              id: dishId,
              name: "Dish",
              description: "",
              price: 0,
              status: "approved",
              image: null,
            };
          }
        })
      );
      if (this.selectedUser?.id === user.id) {
        this.selectedUser.dishes = dishes;
      }
    },

    /* --- --- */
    updateDishStatus(dish, status) {
      dish.status = status;
      store.showToast({
        type: status === "approved" ? "success" : "error",
        title: `Dish ${capitalize(status)}`,
        message: `"${dish.name}" has been ${status}.`,
      });
    },

    /* --- --- */
    openImagePreview(url) {
      if (url) this.previewImageUrl = url;
    },

    /* --- --- */
    getInitials(name) {
      return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();
    },
    formatDate(d) {
      return new Date(d).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    },
    capitalize(s) {
      return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
    },
    getStatusClass(s) {
      return (
        {
          active: "badge-active",
          pending: "badge-pending",
          suspended: "badge-suspended",
          rejected: "badge-rejected",
        }[s] || ""
      );
    },
    getStatusIcon(s) {
      return (
        {
          active: "bi bi-check-circle-fill",
          pending: "bi bi-clock-fill",
          suspended: "bi bi-slash-circle-fill",
          rejected: "bi bi-x-circle-fill",
        }[s] || "bi bi-question-circle"
      );
    },
    getDishStatusClass(s) {
      return (
        {
          approved: "dish-approved",
          pending: "dish-pending",
          rejected: "dish-rejected",
        }[s] || ""
      );
    },
  },
};

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}
</script>

<style scoped>
/* --- --- */
.activate-page {
  max-width: 1200px;
}

/* --- --- */
.header-stats {
  display: flex;
  align-items: center;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--r-xl);
  padding: 14px 20px;
  box-shadow: var(--shadow-sm);
}
.hstat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 18px;
}
.hstat-num {
  font-family: var(--font-display);
  font-size: 1.5rem;
  line-height: 1;
}
.hstat-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
  margin-top: 2px;
}
.hstat-divider {
  width: 1px;
  height: 36px;
  background: var(--border);
}
@media (max-width: 800px) {
  .header-stats {
    display: none;
  }
}

/* --- --- */
.filter-card {
  margin-bottom: 16px;
}
.filter-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.search-wrap {
  flex: 1;
  min-width: 200px;
}
.filter-divider {
  width: 1px;
  height: 28px;
  background: var(--border);
  flex-shrink: 0;
}
.filter-tabs {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.filter-tab {
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: var(--r-md);
  padding: 7px 12px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.18s;
  display: flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-body);
}
.filter-tab:hover {
  border-color: var(--brand);
  color: var(--brand);
  background: var(--brand-pale);
}
.filter-tab.active {
  background: linear-gradient(135deg, var(--brand), var(--brand-light));
  border-color: transparent;
  color: #fff;
  box-shadow: var(--shadow-brand);
}
.tab-count {
  background: rgba(255, 255, 255, 0.25);
  color: inherit;
  font-size: 0.65rem;
  font-weight: 800;
  padding: 1px 5px;
  border-radius: 99px;
}
.filter-tab:not(.active) .tab-count {
  background: var(--border);
  color: var(--text-muted);
}

/* --- --- */
.badge-type-chef {
  background: #f6f1e4;
  color: var(--brand);
}
.badge-type-driver {
  background: #dbeafe;
  color: var(--info);
}

/* --- --- */
.badge-rejected {
  background: var(--danger-bg);
  color: var(--danger);
}

/* --- --- */
.profile-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}
.avatar-lg {
  width: 42px;
  height: 42px;
  font-size: 0.9375rem;
}
.profile-info {
  display: flex;
  flex-direction: column;
}
.profile-name {
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--text-primary);
}
.profile-email {
  font-size: 0.78rem;
  color: var(--text-muted);
}
.date-text {
  font-size: 0.875rem;
  color: var(--text-secondary);
}
.region-text {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

/* --- --- */
.action-cell {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.action-menu {
  position: relative;
}

.menu-trigger {
  width: 36px;
  height: 36px;
  border-radius: 10px;
}
.action-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;

  width: 240px;

  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 14px;

  overflow: hidden;

  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08), 0 6px 12px rgba(0, 0, 0, 0.04);

  z-index: 100;
}

.dropdown-item {
  width: 100%;

  border: none;
  background: transparent;

  display: flex;
  align-items: center;
  gap: 12px;

  padding: 12px 16px;

  font-size: 0.875rem;
  font-weight: 600;

  cursor: pointer;

  transition: 0.2s;
}

.dropdown-item:hover {
  background: var(--bg);
}

.dropdown-item i {
  width: 18px;
  text-align: center;
}

.dropdown-item.success {
  color: var(--success);
}

.dropdown-item.warning {
  color: var(--warning);
}

.dropdown-item.info {
  color: var(--info);
}

.dropdown-item.danger {
  color: var(--danger);
}

.dropdown-divider {
  height: 1px;
  background: var(--border);
  margin: 4px 0;
}
.menu-fade-enter-active,
.menu-fade-leave-active {
  transition: all 0.18s ease;
}

.menu-fade-enter-from,
.menu-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
.btn-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 13px;
  border-radius: var(--r-sm);
  border: none;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s;
  font-family: var(--font-body);
}
.btn-action.view {
  background: var(--bg);
  color: var(--text-secondary);
  border: 1.5px solid var(--border);
}
.btn-action.view:hover {
  color: var(--brand);
  border-color: var(--brand);
  background: var(--brand-pale);
}
.btn-action.approve {
  background: var(--success-bg);
  color: var(--success);
}
.btn-action.approve:hover:not(:disabled) {
  background: var(--success);
  color: #fff;
}
.btn-action.reject {
  background: var(--danger-bg);
  color: var(--danger);
}
.btn-action.reject:hover:not(:disabled) {
  background: var(--danger);
  color: #fff;
}
.btn-action.suspend {
  background: var(--warning-bg);
  color: var(--warning);
}
.btn-action.suspend:hover {
  background: var(--warning);
  color: #fff;
}
.btn-action.reactivate {
  background: var(--info-bg);
  color: var(--info);
}
.btn-action.reactivate:hover {
  background: var(--info);
  color: #fff;
}
.btn-action:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.btn-xs {
  padding: 4px 10px;
  font-size: 0.72rem;
}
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
.btn-icon-sq.danger:hover {
  background: var(--danger-bg);
  color: var(--danger);
  border-color: var(--danger);
}

/* --- --- */
.details-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(28, 25, 23, 0.52);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
  padding: 16px;
}
.details-modal {
  background: var(--bg-card);
  border: 1.5px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 24px 80px rgba(28, 25, 23, 0.2);
  width: 100%;
  max-width: 820px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Header */
.details-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  background: var(--bg);
}
.details-header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}
.avatar-xl {
  width: 52px !important;
  height: 52px !important;
  font-size: 1.1rem !important;
}
.details-name {
  font-family: var(--font-display);
  font-size: 1.2rem;
  color: var(--text-primary);
  margin: 0 0 6px;
}
.details-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.modal-close-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--bg-card);
  color: var(--text-muted);
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s;
}
.modal-close-btn:hover {
  color: var(--danger);
  border-color: var(--danger);
  background: var(--danger-bg);
}

/* Body */
.details-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 24px 4px;
}
.details-section {
  padding: 20px 0;
  border-bottom: 1px solid var(--border);
}
.details-section:last-child {
  border-bottom: none;
}
.section-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}
.section-icon {
  color: var(--brand);
  font-size: 1rem;
}
.section-heading {
  font-size: 0.875rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Info grid */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}
.info-full {
  grid-column: 1 / -1;
}
.info-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.info-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
}
.info-value {
  font-size: 0.9rem;
  color: var(--text-primary);
  font-weight: 500;
}
.license-plate {
  font-family: monospace;
  letter-spacing: 2px;
  background: var(--brand-pale);
  color: var(--brand);
  padding: 3px 10px;
  border-radius: 6px;
  display: inline-block;
  font-weight: 700;
}

/* Documents grid */
.docs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}
.doc-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.doc-preview {
  width: 100%;
  aspect-ratio: 4/3;
  border: 1.5px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  background: var(--bg);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.doc-preview:hover {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px var(--brand-glow);
}
.doc-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.doc-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 1.6rem;
}
.doc-overlay {
  position: absolute;
  inset: 0;
  background: rgba(28, 25, 23, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.2rem;
  opacity: 0;
  transition: opacity 0.2s;
}
.doc-preview:hover .doc-overlay {
  opacity: 1;
}
.doc-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-align: center;
}

/* Dishes grid */
.dishes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px;
}
.dish-card {
  border: 1.5px solid var(--border);
  border-radius: 14px;
  overflow: hidden;
  background: var(--bg-card);
  transition: box-shadow 0.2s;
}
.dish-card:hover {
  box-shadow: 0 6px 20px rgba(28, 25, 23, 0.08);
}
.dish-image-wrap {
  position: relative;
}
.dish-image {
  width: 100%;
  height: 140px;
  object-fit: cover;
  display: block;
}
.dish-image-placeholder {
  height: 140px;
  background: var(--bg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 2rem;
}
.dish-status-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 0.67rem;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 99px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.dish-approved {
  background: var(--success-bg);
  color: var(--success);
}
.dish-pending {
  background: var(--warning-bg);
  color: var(--warning);
}
.dish-rejected {
  background: var(--danger-bg);
  color: var(--danger);
}
.dish-body {
  padding: 12px;
}
.dish-name {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 4px;
}
.dish-desc {
  font-size: 0.78rem;
  color: var(--text-secondary);
  margin: 0 0 10px;
  line-height: 1.45;
}
.dish-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
}
.dish-price {
  font-size: 0.95rem;
  font-weight: 800;
  color: var(--brand);
}
.dish-actions {
  display: flex;
  gap: 5px;
}

/* Footer */
.details-footer {
  padding: 16px 24px 18px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  flex-shrink: 0;
  background: var(--bg);
}
.footer-actions-right {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* --- --- */
.reject-modal {
  background: var(--bg-card);
  border: 1.5px solid var(--border);
  border-radius: 18px;
  box-shadow: 0 24px 80px rgba(28, 25, 23, 0.2);
  width: 100%;
  max-width: 500px;
  overflow: hidden;
}
.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
}
.field-textarea {
  resize: vertical;
  min-height: 90px;
}
.is-invalid {
  border-color: var(--danger) !important;
}
.invalid-msg {
  font-size: 0.75rem;
  color: var(--danger);
}

/* --- --- */
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
  cursor: zoom-out;
}
.lightbox-inner {
  position: relative;
  max-width: 860px;
  width: 100%;
}
.lightbox-img {
  width: 100%;
  border-radius: 12px;
  display: block;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}
.lightbox-close {
  position: absolute;
  top: -14px;
  right: -14px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff;
  border: none;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
  transition: all 0.2s;
}
.lightbox-close:hover {
  background: var(--danger);
  color: #fff;
}

/* --- --- */
.confirm-icon {
  flex-shrink: 0;
}
.icon-danger {
  background: var(--danger-bg);
  color: var(--danger);
}

/* --- --- */
.chief-row {
  transition: background 0.15s;
}

/* --- --- */
.modal-fade-enter-active {
  transition: all 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.modal-fade-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
.modal-fade-enter-from .details-modal,
.modal-fade-enter-from .reject-modal {
  transform: scale(0.96) translateY(16px);
}
.modal-fade-leave-to .details-modal,
.modal-fade-leave-to .reject-modal {
  transform: scale(0.97);
}

/* Verification steps checklist */
.steps-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.step-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border-radius: 99px;
  border: 1.5px solid var(--border);
  font-size: 0.78rem;
  background: var(--bg);
}
.step-pill i {
  font-size: 0.85rem;
}
.step-name {
  font-weight: 700;
  color: var(--text-primary);
}
.step-status {
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  font-size: 0.66rem;
}
.step-verified {
  border-color: var(--success);
  background: var(--success-bg);
}
.step-verified .step-status,
.step-verified i {
  color: var(--success);
}
.step-pending {
  opacity: 0.85;
}
.step-pending .step-status,
.step-pending i {
  color: var(--text-muted);
}
.step-in_progress .step-status,
.step-in_progress i {
  color: var(--warning);
}
.step-rejected {
  border-color: var(--danger);
  background: var(--danger-bg);
}
.step-rejected .step-status,
.step-rejected i {
  color: var(--danger);
}
.step-pill.selected {
  outline: 2px dashed var(--warning);
  outline-offset: 2px;
  transform: translateY(-1px);
}
.step-pill:hover {
  border-color: var(--warning);
}

/* Step change-request hint + button */
.steps-hint {
  font-size: 0.78rem;
  color: var(--text-muted);
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.btn-action.request-changes {
  background: var(--warning-bg, #fff7e6);
  color: var(--warning, #b45309);
  border: 1.5px solid var(--warning, #b45309);
}
.btn-action.request-changes:hover {
  filter: brightness(0.96);
}

/* Address cards */
.addr-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.addr-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border: 1.5px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
}
.addr-main {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.addr-line1 {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-primary);
}
.addr-line1 i {
  color: var(--brand);
  margin-right: 4px;
}
.addr-line2 {
  font-size: 0.76rem;
  color: var(--text-muted);
}
.zone-badge {
  background: var(--brand-pale, rgba(59, 130, 246, 0.12));
  color: var(--brand);
  white-space: nowrap;
}
.zone-badge small {
  font-weight: 600;
  margin-left: 4px;
}
.doc-card-wide {
  min-width: 240px;
}

/* --- --- */
@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
  .docs-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .dishes-grid {
    grid-template-columns: 1fr;
  }
  .action-cell {
    justify-content: flex-start;
  }
  .details-modal {
    max-height: 95vh;
    border-radius: 16px;
  }
}
</style>
