<template>
  <div class="availability-page">
    <!-- ═══════════════════════════════════════════════════ PAGE HEADER -->
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">Configuration</div>
        <h1 class="page-title">Availability Zones</h1>
        <p class="page-subtitle">
          Define delivery zones with custom pricing for each area.
        </p>
      </div>
      <div class="header-actions">
        <button class="btn-ghost" @click="fetchZones" :disabled="zonesLoading">
          <i class="bi bi-arrow-clockwise" :class="{ spin: zonesLoading }"></i>
          Refresh
        </button>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════ STAT CARDS -->
    <div class="stats-grid">
      <div class="stat-card" v-for="s in statistics" :key="s.label">
        <div class="stat-icon" :style="{ background: s.bg, color: s.color }">
          <i :class="s.icon"></i>
        </div>
        <div class="stat-value">{{ s.value }}</div>
        <div class="stat-label">{{ s.label }}</div>
      </div>
    </div>

    <!-- ═════════════════════════════════════════ CREATE / EDIT FORM -->
    <div class="pcard form-card">
      <div class="pcard-header">
        <div class="card-heading-with-icon">
          <span class="card-heading-icon">
            <i
              :class="
                isEditing ? 'bi bi-pencil-square' : 'bi bi-plus-circle-fill'
              "
            ></i>
          </span>
          <h5>{{ isEditing ? "Edit Zone" : "Create New Zone" }}</h5>
        </div>
        <button
          v-if="isEditing"
          class="btn-ghost"
          @click="cancelEdit"
          style="padding: 6px 14px; font-size: 0.8rem"
        >
          <i class="bi bi-x"></i> Cancel Edit
        </button>
      </div>

      <div class="pcard-body">
        <div class="form-grid">
          <!-- Zone Name -->
          <div class="form-field">
            <label class="field-label"
              >Zone Name <span class="req">*</span></label
            >
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-map"></i>
              <input
                class="field-input"
                :class="{ 'input-error': v.name }"
                type="text"
                v-model.trim="form.name"
                placeholder="e.g., Nasr City North"
                @input="clearV('name')"
              />
            </div>
            <span v-if="v.name" class="v-msg">{{ v.name }}</span>
          </div>

          <!-- Governorate -->
          <div class="form-field">
            <label class="field-label"
              >Governorate <span class="req">*</span></label
            >
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-geo-alt"></i>
              <select
                class="field-select"
                :class="{ 'input-error': v.governorate }"
                v-model="form.governorate"
                @change="
                  form.city = '';
                  clearV('governorate');
                "
              >
                <option disabled value="">Select governorate</option>
                <option v-for="g in governorates" :key="g">{{ g }}</option>
              </select>
            </div>
            <span v-if="v.governorate" class="v-msg">{{ v.governorate }}</span>
          </div>

          <!-- City -->
          <div class="form-field">
            <label class="field-label">City <span class="req">*</span></label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-buildings"></i>
              <select
                class="field-select"
                :class="{ 'input-error': v.city }"
                v-model="form.city"
                @change="clearV('city')"
                :disabled="!form.governorate"
              >
                <option disabled value="">Select city</option>
                <option v-for="c in citiesForSelectedGov" :key="c">
                  {{ c }}
                </option>
              </select>
            </div>
            <span v-if="v.city" class="v-msg">{{ v.city }}</span>
          </div>

          <!-- Avg Base Fee -->
          <div class="form-field">
            <label class="field-label"
              >Avg Base Fee (EGP) <span class="req">*</span></label
            >
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-currency-dollar"></i>
              <input
                class="field-input"
                :class="{ 'input-error': v.delivery_avg_fee_base }"
                type="number"
                min="0"
                step="0.5"
                v-model.number="form.delivery_avg_fee_base"
                placeholder="0.00"
                @input="clearV('delivery_avg_fee_base')"
              />
            </div>
            <span v-if="v.delivery_avg_fee_base" class="v-msg">{{
              v.delivery_avg_fee_base
            }}</span>
          </div>

          <!-- Highest Base Fee -->
          <div class="form-field">
            <label class="field-label"
              >Highest Base Fee (EGP) <span class="req">*</span></label
            >
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-arrow-up-circle"></i>
              <input
                class="field-input"
                :class="{ 'input-error': v.delivery_highest_fee_base }"
                type="number"
                min="0"
                step="0.5"
                v-model.number="form.delivery_highest_fee_base"
                placeholder="0.00"
                @input="clearV('delivery_highest_fee_base')"
              />
            </div>
            <span v-if="v.delivery_highest_fee_base" class="v-msg">{{
              v.delivery_highest_fee_base
            }}</span>
          </div>

          <!-- Lowest Base Fee -->
          <div class="form-field">
            <label class="field-label"
              >Lowest Base Fee (EGP) <span class="req">*</span></label
            >
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-arrow-down-circle"></i>
              <input
                class="field-input"
                :class="{ 'input-error': v.delivery_lowest_fee_base }"
                type="number"
                min="0"
                step="0.5"
                v-model.number="form.delivery_lowest_fee_base"
                placeholder="0.00"
                @input="clearV('delivery_lowest_fee_base')"
              />
            </div>
            <span v-if="v.delivery_lowest_fee_base" class="v-msg">{{
              v.delivery_lowest_fee_base
            }}</span>
          </div>

          <!-- Per KM Fee -->
          <div class="form-field">
            <label class="field-label"
              >Per KM Fee (EGP) <span class="req">*</span></label
            >
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-signpost-2"></i>
              <input
                class="field-input"
                :class="{ 'input-error': v.delivery_fee_per_km }"
                type="number"
                min="0"
                step="0.1"
                v-model.number="form.delivery_fee_per_km"
                placeholder="0.00"
                @input="clearV('delivery_fee_per_km')"
              />
            </div>
            <span v-if="v.delivery_fee_per_km" class="v-msg">{{
              v.delivery_fee_per_km
            }}</span>
          </div>
        </div>

        <!-- Map Section -->
        <div class="map-section">
          <div class="map-label">
            <i class="bi bi-pentagon" style="color: var(--brand)"></i>
            <span>Draw Zone Polygon</span>
            <span class="map-hint"
              >Use the polygon tool in the left toolbar — one polygon per
              zone</span
            >
            <span v-if="form.polygon.length >= 3" class="polygon-ok">
              <i class="bi bi-check-circle-fill"></i>
              {{ form.polygon.length }} points
            </span>
          </div>
          <span
            v-if="v.polygon"
            class="v-msg"
            style="display: block; margin-bottom: 8px"
            >{{ v.polygon }}</span
          >
          <div
            id="av-map"
            class="leaflet-map"
            :class="{ 'map-error': v.polygon }"
          ></div>
          <!-- Place search -->
          <div class="map-search-wrap">
            <i class="bi bi-search map-search-icon"></i>
            <input
              class="map-search-input"
              v-model="searchQuery"
              @input="debouncedSearch"
              @keydown.enter="selectFirstResult"
              placeholder="Search for a place in this area…"
            />
            <span
              v-if="searching"
              class="map-search-spinner spinner-border spinner-border-sm"
            ></span>
            <button
              v-if="searchQuery && !searching"
              class="map-search-clear"
              @click="clearSearch"
            >
              <i class="bi bi-x"></i>
            </button>
            <ul v-if="searchResults.length" class="map-search-results">
              <li
                v-for="(r, i) in searchResults"
                :key="i"
                @click="selectPlace(r)"
                @mouseenter="hoverIndex = i"
                :class="{ hovered: hoverIndex === i }"
              >
                <i class="bi bi-geo-alt me-1"></i>
                {{ r.display_name }}
              </li>
            </ul>
          </div>
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <button class="btn-brand" @click="saveZone" :disabled="saving">
            <span
              v-if="saving"
              class="spinner-border spinner-border-sm me-1"
            ></span>
            <i
              v-else
              :class="isEditing ? 'bi bi-check-lg' : 'bi bi-plus-lg'"
            ></i>
            {{
              saving ? "Saving…" : isEditing ? "Save Changes" : "Create Zone"
            }}
          </button>
          <button v-if="isEditing" class="btn-ghost" @click="cancelEdit">
            Cancel
          </button>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════ ZONES TABLE -->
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
            All Zones
            <span class="count-badge">{{ filteredZones.length }}</span>
          </h5>
        </div>
        <!-- Search + Filters -->
        <div class="table-filters">
          <div class="field-icon-wrap search-wrap">
            <i class="field-icon bi bi-search"></i>
            <input
              class="field-input"
              v-model="searchQ"
              placeholder="Search zone, city, governorate…"
            />
          </div>
          <select class="filter-select" v-model="filterGov">
            <option value="">All Governorates</option>
            <option v-for="g in governorates" :key="g">{{ g }}</option>
          </select>
          <select class="filter-select" v-model="filterCity">
            <option value="">All Cities</option>
            <option v-for="c in allCities" :key="c">{{ c }}</option>
          </select>
        </div>
      </div>

      <div class="pcard-body no-pad">
        <!-- Loading -->
        <div v-if="zonesLoading" style="padding: 16px">
          <div
            v-for="n in 4"
            :key="n"
            class="loading-row"
            style="
              display: flex;
              align-items: center;
              gap: 16px;
              margin-bottom: 16px;
            "
          >
            <div
              class="skeleton"
              style="height: 14px; width: 25%; border-radius: 6px"
            ></div>
            <div
              class="skeleton"
              style="height: 14px; width: 18%; border-radius: 6px"
            ></div>
            <div
              class="skeleton"
              style="height: 14px; width: 18%; border-radius: 6px"
            ></div>
            <div
              class="skeleton"
              style="
                height: 14px;
                width: 10%;
                border-radius: 6px;
                margin-left: auto;
              "
            ></div>
            <div
              class="skeleton"
              style="height: 28px; width: 70px; border-radius: 8px"
            ></div>
          </div>
        </div>

        <!-- Empty -->
        <div v-else-if="zones.length === 0" class="empty-state">
          <div class="empty-state-icon"><i class="bi bi-map"></i></div>
          <h6>No zones defined yet</h6>
          <p>Create your first delivery zone using the form above.</p>
          <div
            style="
              display: flex;
              gap: 10px;
              margin-top: 16px;
              justify-content: center;
            "
          >
            <button class="btn-brand btn-sm" @click="scrollToForm">
              <i class="bi bi-plus-lg"></i> Create Zone
            </button>
            <button class="btn-ghost btn-sm" @click="fetchZones">
              <i class="bi bi-arrow-clockwise"></i> Refresh
            </button>
          </div>
        </div>

        <!-- No filter results -->
        <div v-else-if="filteredZones.length === 0" class="empty-state">
          <div class="empty-state-icon"><i class="bi bi-funnel"></i></div>
          <h6>No results found</h6>
          <p>Try adjusting your search or filter criteria.</p>
        </div>

        <!-- Table -->
        <div v-else class="table-responsive">
          <table class="premium-table">
            <thead>
              <tr>
                <th @click="sortBy('name')" class="sortable-th">
                  Zone Name <i :class="sortIcon('name')"></i>
                </th>
                <th @click="sortBy('governorate')" class="sortable-th">
                  Governorate <i :class="sortIcon('governorate')"></i>
                </th>
                <th @click="sortBy('city')" class="sortable-th">
                  City <i :class="sortIcon('city')"></i>
                </th>
                <th
                  @click="sortBy('delivery_avg_fee_base')"
                  class="sortable-th"
                >
                  Avg Base Fee
                  <i :class="sortIcon('delivery_avg_fee_base')"></i>
                </th>
                <th
                  @click="sortBy('delivery_highest_fee_base')"
                  class="sortable-th"
                >
                  Highest <i :class="sortIcon('delivery_highest_fee_base')"></i>
                </th>
                <th
                  @click="sortBy('delivery_lowest_fee_base')"
                  class="sortable-th"
                >
                  Lowest <i :class="sortIcon('delivery_lowest_fee_base')"></i>
                </th>
                <th @click="sortBy('delivery_fee_per_km')" class="sortable-th">
                  Per KM <i :class="sortIcon('delivery_fee_per_km')"></i>
                </th>
                <th
                  @click="sortBy('status')"
                  class="sortable-th"
                  style="text-align: center"
                >
                  Status <i :class="sortIcon('status')"></i>
                </th>
                <th style="text-align: right; padding-right: 20px">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="zone in paginatedZones" :key="zone.id">
                <td>
                  <div class="zone-name-cell">
                    <span class="zone-dot"></span>
                    <span style="font-weight: 600">{{ zone.name }}</span>
                  </div>
                </td>
                <td>
                  <span class="text-secondary-sm">{{ zone.governorate }}</span>
                </td>
                <td>
                  <span class="text-secondary-sm">{{ zone.city }}</span>
                </td>
                <td>
                  <span class="fee-value"
                    >{{ zone.delivery_avg_fee_base ?? "—" }} EGP</span
                  >
                </td>
                <td>
                  <span class="fee-value"
                    >{{ zone.delivery_highest_fee_base ?? "—" }} EGP</span
                  >
                </td>
                <td>
                  <span class="fee-value"
                    >{{ zone.delivery_lowest_fee_base ?? "—" }} EGP</span
                  >
                </td>
                <td>
                  <span class="fee-value"
                    >{{ zone.delivery_fee_per_km ?? "—" }} EGP</span
                  >
                </td>
                <td style="text-align: center">
                  <span
                    class="status-badge"
                    :class="zone.status === 'active' ? 'active' : 'inactive'"
                    @click="toggleZoneStatus(zone)"
                    title="Click to toggle status"
                  >
                    {{ zone.status === "active" ? "Active" : "Inactive" }}
                  </span>
                </td>
                <td>
                  <div class="table-actions">
                    <button
                      class="btn-icon-sq view"
                      @click="viewZone(zone)"
                      title="View details"
                    >
                      <i class="bi bi-eye"></i>
                    </button>
                    <button
                      class="btn-icon-sq edit"
                      @click="editZone(zone)"
                      title="Edit zone"
                    >
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button
                      class="btn-icon-sq danger"
                      @click="confirmDeleteZone(zone)"
                      title="Delete zone"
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
          :totalItems="filteredZones.length"
          :perPage="perPage"
          @page-change="page = $event"
        />
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════ VIEW MODAL -->
    <teleport to="body">
      <transition name="modal-fade">
        <div
          v-if="showViewModal && viewingZone"
          class="modal-backdrop"
          @click.self="closeViewModal"
        >
          <div class="view-modal">
            <div class="view-modal-head">
              <div style="display: flex; align-items: center; gap: 10px">
                <div class="view-modal-icon">
                  <i class="bi bi-map-fill"></i>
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
                    {{ viewingZone.name }}
                  </h5>
                  <p
                    style="
                      margin: 0;
                      font-size: 0.78rem;
                      color: var(--text-muted);
                    "
                  >
                    Zone Details
                  </p>
                </div>
              </div>
              <button class="modal-close-x" @click="closeViewModal">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>

            <div class="view-modal-body">
              <!-- Info grid -->
              <div class="view-info-grid">
                <div class="view-info-item">
                  <span class="view-info-label">Zone Name</span>
                  <span class="view-info-value">{{ viewingZone.name }}</span>
                </div>
                <div class="view-info-item">
                  <span class="view-info-label">Governorate</span>
                  <span class="view-info-value">{{
                    viewingZone.governorate
                  }}</span>
                </div>
                <div class="view-info-item">
                  <span class="view-info-label">City</span>
                  <span class="view-info-value">{{ viewingZone.city }}</span>
                </div>
                <div class="view-info-item">
                  <span class="view-info-label">Avg Base Fee</span>
                  <span class="view-info-value fee-highlight"
                    >{{ viewingZone.delivery_avg_fee_base }} EGP</span
                  >
                </div>
                <div class="view-info-item">
                  <span class="view-info-label">Highest Base Fee</span>
                  <span class="view-info-value fee-highlight"
                    >{{ viewingZone.delivery_highest_fee_base }} EGP</span
                  >
                </div>
                <div class="view-info-item">
                  <span class="view-info-label">Lowest Base Fee</span>
                  <span class="view-info-value fee-highlight"
                    >{{ viewingZone.delivery_lowest_fee_base }} EGP</span
                  >
                </div>
                <div class="view-info-item">
                  <span class="view-info-label">Per KM Fee</span>
                  <span class="view-info-value fee-highlight"
                    >{{ viewingZone.delivery_fee_per_km }} EGP</span
                  >
                </div>
                <div class="view-info-item">
                  <span class="view-info-label">Polygon Points</span>
                  <span class="view-info-value"
                    >{{ (viewingZone.polygon || []).length }} coordinates</span
                  >
                </div>
                <div class="view-info-item" v-if="viewingZone.created_at">
                  <span class="view-info-label">Created</span>
                  <span class="view-info-value">{{
                    formatDate(viewingZone.created_at)
                  }}</span>
                </div>
                <div class="view-info-item" v-if="viewingZone.updated_at">
                  <span class="view-info-label">Updated</span>
                  <span class="view-info-value">{{
                    formatDate(viewingZone.updated_at)
                  }}</span>
                </div>
              </div>

              <!-- Mini map -->
              <div class="minimap-label">
                <i class="bi bi-geo-alt-fill" style="color: var(--brand)"></i>
                Zone Map Preview
              </div>
              <div id="view-map" class="leaflet-map mini-map"></div>
            </div>

            <div class="view-modal-foot">
              <button class="btn-ghost" @click="closeViewModal">Close</button>
              <button class="btn-brand" @click="editZoneFromView(viewingZone)">
                <i class="bi bi-pencil"></i> Edit Zone
              </button>
            </div>
          </div>
        </div>
      </transition>
    </teleport>

    <!-- ══════════════════════════════════════════ DELETE CONFIRM -->
    <ConfirmDialog
      :visible="showDeleteConfirm"
      title="Delete Zone"
      :message="`Are you sure you want to delete '${
        zoneToDelete ? zoneToDelete.name : ''
      }'? This cannot be undone.`"
      type="danger"
      confirmText="Delete Zone"
      confirmIcon="bi bi-trash"
      @confirm="executeDeleteZone"
      @cancel="showDeleteConfirm = false"
    />
  </div>
</template>

<script>
import axios from "axios";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-draw";
import "leaflet-draw/dist/leaflet.draw.css";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import store from "@/store";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import PaginationBar from "@/components/PaginationBar.vue";

/* Fix Leaflet default icon */
L.Marker.prototype.options.icon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const API = "/api/v1/az/";
const POLY_STYLE = {
  color: "#C8782A",
  weight: 3,
  fillColor: "#C8782A",
  fillOpacity: 0.18,
};

/* leaflet-draw 1.0.4 + Leaflet 1.9 compatibility: fix tooltip crash */
if (L.Draw && L.Draw.Polygon) {
  L.Draw.Polygon.prototype._getArea = function () {
    if (!this._poly) return 0;
    var latlngs = this._poly.getLatLngs();
    if (latlngs && Array.isArray(latlngs[0])) {
      latlngs = latlngs[0];
    }
    return L.GeometryUtil.geodesicArea(latlngs);
  };
  L.Draw.Polygon.prototype._getTooltipText = function () {
    if (!this._markers) return { text: "" };
    try {
      var t, e;
      if (this._markers.length === 0) {
        t = L.drawLocal.draw.handlers.polygon.tooltip.start;
      } else if (this._markers.length < 3) {
        t = L.drawLocal.draw.handlers.polygon.tooltip.cont;
        e = this._getMeasurementString();
      } else {
        t = L.drawLocal.draw.handlers.polygon.tooltip.end;
        e = this._getMeasurementString();
      }
      return { text: t, subtext: e };
    } catch (e2) {
      return { text: "" };
    }
  };
  L.Draw.Polygon.prototype._getMeasurementString = function () {
    try {
      var t = this._area,
        e = "";
      if (t || this.options.showArea) {
        if (!this._area) this._getArea();
        var u = L.GeometryUtil.readableArea(this._area, this.options.metric);
        e = u || "";
      }
      return e;
    } catch (e2) {
      return "";
    }
  };
}
/* Guard _updateTooltip against null tooltip (race after disable) */
if (L.Draw && L.Draw.Polyline) {
  var _origUpdateTooltip = L.Draw.Polyline.prototype._updateTooltip;
  L.Draw.Polyline.prototype._updateTooltip = function () {
    if (!this._tooltip) return;
    return _origUpdateTooltip.apply(this, arguments);
  };
  /* Guard _onMouseMove against missing _mouseMarker */
  L.Draw.Polyline.prototype._onMouseMove = function (t) {
    if (!this._mouseMarker) return;
    var e = this._map.mouseEventToLayerPoint(t.originalEvent);
    var i = this._map.layerPointToLatLng(e);
    this._currentLatLng = i;
    this._updateTooltip(i);
    this._updateGuide(e);
    this._mouseMarker.setLatLng(i);
    L.DomEvent.preventDefault(t.originalEvent);
  };
}

/* Normalize the variety of API response shapes */
function normalizeList(res) {
  const d = res?.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.data)) return d.data;
  if (Array.isArray(d?.results)) return d.results;
  if (Array.isArray(d?.response)) return d.response;
  return [];
}

export default {
  name: "AvailabilityPage",
  components: { ConfirmDialog, PaginationBar },

  data() {
    return {
      /* ── State ── */
      isEditing: false,
      saving: false,
      zonesLoading: false,
      showDeleteConfirm: false,
      showViewModal: false,
      zoneToDelete: null,
      viewingZone: null,

      /* ── Form & validation ── */
      form: {
        id: null,
        name: "",
        governorate: "",
        city: "",
        polygon: [],
        delivery_avg_fee_base: 0,
        delivery_highest_fee_base: 0,
        delivery_lowest_fee_base: 0,
        delivery_fee_per_km: 0,
      },
      v: {
        name: "",
        governorate: "",
        city: "",
        delivery_avg_fee_base: "",
        delivery_highest_fee_base: "",
        delivery_lowest_fee_base: "",
        delivery_fee_per_km: "",
        polygon: "",
      },

      /* ── Table controls ── */
      searchQ: "",
      filterGov: "",
      filterCity: "",
      sortField: "name",
      sortDir: "asc",
      page: 1,
      perPage: 10,

      /* ── Data ── */
      zones: [],

      /* ── Map refs ── */
      map: null,
      drawnItems: null,
      viewMap: null,
      viewLayer: null,

      /* ── Map search ── */
      searchQuery: "",
      searchResults: [],
      searching: false,
      searchTimer: null,
      hoverIndex: -1,

      /* ── Geo data ── */
      governorates: [
        "Alexandria",
        "Assiut",
        "Aswan",
        "Beheira",
        "Beni Suef",
        "Cairo",
        "Dakahlia",
        "Damietta",
        "Faiyum",
        "Gharbia",
        "Giza",
        "Ismailia",
        "Kafr El Sheikh",
        "Luxor",
        "Matruh",
        "Minya",
        "Monufia",
        "New Valley",
        "North Sinai",
        "Port Said",
        "Qalyubia",
        "Qena",
        "Red Sea",
        "Sharqia",
        "Sohag",
        "South Sinai",
        "Suez",
      ],
      cities: {
        Cairo: [
          "Nasr City",
          "Heliopolis",
          "Maadi",
          "Mohandessin",
          "Zamalek",
          "Downtown",
          "New Cairo",
          "5th Settlement",
          "1st Settlement",
          "Madinaty",
          "El Shorouk",
          "Rehab City",
          "Badr City",
          "El Obour",
          "Sheraton",
          "Ain Shams",
          "Abbaseya",
        ],
        Giza: [
          "Dokki",
          "Haram",
          "6th October",
          "Sheikh Zayed",
          "Agouza",
          "Mohandessin",
          "Faisal",
          "Pyramids Gardens",
          "Bulaq El Dakrur",
          "Imbaba",
          "El Warraq",
          "Kerdasa",
          "Abu Rawash",
        ],
        Alexandria: [
          "Smouha",
          "Gleem",
          "Sidi Bishr",
          "Montaza",
          "Miami",
          "Stanley",
          "Mandara",
          "El Agamy",
          "Borg El Arab",
          "Abu Qir",
          "Raml Station",
          "Moharam Bek",
          "El Ibrahimiya",
          "Kafr Abdu",
          "Saba Pasha",
        ],
        Aswan: [
          "Aswan City",
          "Daraw",
          "Kom Ombo",
          "Edfu",
          "Nasr El Nuba",
          "Abu Simbel",
          "Kalabsha",
        ],
        Assiut: [
          "Assiut City",
          "Manfalut",
          "Abnub",
          "Sahel Selim",
          "Abu Tij",
          "El Badari",
          "El Ghanayem",
          "Dayrut",
        ],
        Beheira: [
          "Damanhur",
          "Kafr El Dawar",
          "Rosetta",
          "Edko",
          "Wadi El Natrun",
          "Abu Hummus",
          "Delengat",
          "Kom Hamada",
          "Hosh Issa",
        ],
        "Beni Suef": [
          "Beni Suef City",
          "El Fashn",
          "Nasser",
          "Biba",
          "Somasta",
          "El Wasta",
        ],
        Dakahlia: [
          "Mansoura",
          "Mit Ghamr",
          "Talkha",
          "Gamasa",
          "El Matareya",
          "Belqas",
          "El Senbellawein",
          "Dikirnis",
          "Nabroh",
        ],
        Damietta: [
          "Damietta City",
          "Faraskur",
          "Ras El Bar",
          "Kafr Saad",
          "El Zarqa",
          "New Damietta",
        ],
        Faiyum: [
          "Faiyum City",
          "Senores",
          "Itsa",
          "Tamiya",
          "Abshaway",
          "Youssef El Seddik",
        ],
        Gharbia: [
          "Tanta",
          "El Mahalla El Kubra",
          "Kafr El Zayat",
          "Samannoud",
          "El Santa",
          "Basyoun",
          "Zefta",
        ],
        Ismailia: [
          "Ismailia City",
          "Fayed",
          "Qantara",
          "Abu Sultan",
          "Tell El Kebir",
        ],
        "Kafr El Sheikh": [
          "Kafr El Sheikh City",
          "Desouk",
          "Baltim",
          "Hamool",
          "El Riyad",
          "Sidi Salem",
          "Metoubas",
        ],
        Luxor: ["Luxor City", "Esna", "Armant", "El Karnak", "New Tiba"],
        Matruh: [
          "Marsa Matruh",
          "El Alamein",
          "Siwa",
          "Sallum",
          "El Dabaa",
          "El Negaila",
          "Barrani",
        ],
        Minya: [
          "Minya City",
          "Mallawi",
          "Maghagha",
          "Beni Mazar",
          "Abu Qurqas",
          "Deir Mawas",
          "Samalut",
          "El Idwa",
        ],
        Monufia: [
          "Shibin El Kom",
          "Menouf",
          "Sadat City",
          "Bagour",
          "El Shohada",
          "Tala",
          "Barakat",
        ],
        "New Valley": ["Kharga", "Dakhla", "Farafra", "Balat", "El Qasr"],
        "North Sinai": [
          "El Arish",
          "Sheikh Zuweid",
          "Rafah",
          "Bir El Abd",
          "Nakhl",
        ],
        "Port Said": [
          "Port Fouad",
          "El Arab",
          "El Zohour",
          "El Manakh",
          "Sharq",
        ],
        Qalyubia: [
          "Banha",
          "Qalyub",
          "Shubra El Kheima",
          "El Khanka",
          "Qaha",
          "Tukh",
          "Kafr Shukr",
        ],
        Qena: [
          "Qena City",
          "Nag Hammadi",
          "Abu Tesht",
          "Farshut",
          "El Waqf",
          "Qus",
          "Deshna",
        ],
        "Red Sea": [
          "Hurghada",
          "El Gouna",
          "Safaga",
          "Marsa Alam",
          "Quseir",
          "Ras Ghareb",
          "Makadi Bay",
          "Soma Bay",
        ],
        Sharqia: [
          "Zagazig",
          "Bilbeis",
          "Abu Hammad",
          "Hehya",
          "Kafr Saqr",
          "El Husseiniya",
          "Menya El Qamh",
          "Abu Kabir",
          "10th of Ramadan",
        ],
        Sohag: [
          "Sohag City",
          "Akhmim",
          "Girga",
          "Tahta",
          "El Balyana",
          "Dar El Salam",
          "Tima",
          "Sakulta",
        ],
        "South Sinai": [
          "Sharm El Sheikh",
          "Dahab",
          "Nuweiba",
          "Saint Catherine",
          "Taba",
          "Ras Sidr",
          "Abu Zenima",
          "El Tor",
        ],
        Suez: ["Attaka", "El Arbain", "Port Tawfik", "Faisal", "Ganayen"],
      },
    };
  },

  computed: {
    citiesForSelectedGov() {
      return this.cities[this.form.governorate] || [];
    },
    allCities() {
      const s = new Set();
      this.zones.forEach((z) => {
        if (z.city) s.add(z.city);
      });
      return [...s].sort();
    },

    filteredZones() {
      let list = this.zones;
      const q = this.searchQ.toLowerCase();
      if (q)
        list = list.filter(
          (z) =>
            z.name?.toLowerCase().includes(q) ||
            z.governorate?.toLowerCase().includes(q) ||
            z.city?.toLowerCase().includes(q)
        );
      if (this.filterGov)
        list = list.filter((z) => z.governorate === this.filterGov);
      if (this.filterCity)
        list = list.filter((z) => z.city === this.filterCity);

      // Sort
      list = [...list].sort((a, b) => {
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

    paginatedZones() {
      const start = (this.page - 1) * this.perPage;
      return this.filteredZones.slice(start, start + this.perPage);
    },

    statistics() {
      const z = this.zones;
      const avgFees = z.map((x) => Number(x.delivery_avg_fee_base) || 0);
      const avg = avgFees.length
        ? (avgFees.reduce((a, b) => a + b, 0) / avgFees.length).toFixed(0)
        : 0;
      const highestFees = z.map(
        (x) => Number(x.delivery_highest_fee_base) || 0
      );
      const max = highestFees.length ? Math.max(...highestFees).toFixed(0) : 0;
      const lowestFees = z.map((x) => Number(x.delivery_lowest_fee_base) || 0);
      const min = lowestFees.length ? Math.min(...lowestFees).toFixed(0) : 0;
      const kmFees = z.map((x) => Number(x.delivery_fee_per_km) || 0);
      const avgKm = kmFees.length
        ? (kmFees.reduce((a, b) => a + b, 0) / kmFees.length).toFixed(1)
        : 0;
      const govs = new Set(z.map((x) => x.governorate)).size;
      const cities = new Set(z.map((x) => x.city)).size;

      return [
        {
          label: "Total Zones",
          value: z.length,
          icon: "bi bi-map",
          bg: "var(--brand-pale)",
          color: "var(--brand)",
        },
        {
          label: "Governorates",
          value: govs,
          icon: "bi bi-geo-alt-fill",
          bg: "var(--info-bg)",
          color: "var(--info)",
        },
        {
          label: "Cities Covered",
          value: cities,
          icon: "bi bi-buildings-fill",
          bg: "var(--success-bg)",
          color: "var(--success)",
        },
        {
          label: "Avg Base Fee",
          value: `${avg} EGP`,
          icon: "bi bi-currency-dollar",
          bg: "var(--warning-bg)",
          color: "var(--warning)",
        },
        {
          label: "Highest Base Fee",
          value: `${max} EGP`,
          icon: "bi bi-arrow-up-circle",
          bg: "var(--danger-bg)",
          color: "var(--danger)",
        },
        {
          label: "Lowest Base Fee",
          value: `${min} EGP`,
          icon: "bi bi-arrow-down-circle",
          bg: "rgba(22,163,74,.1)",
          color: "var(--success)",
        },
        {
          label: "Avg Per KM",
          value: `${avgKm} EGP`,
          icon: "bi bi-signpost-2",
          bg: "rgba(168,85,247,.1)",
          color: "#9333ea",
        },
      ];
    },
  },

  mounted() {
    this.$nextTick(() => {
      this.initMap();
      this.fetchZones();
    });
  },

  beforeUnmount() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    if (this.viewMap) {
      this.viewMap.remove();
      this.viewMap = null;
    }
  },

  methods: {
    /* ══ MAP SETUP ═════════════════════════════════════════════════════ */
    initMap() {
      if (this.map) return; // guard against double-init

      this.map = L.map("av-map").setView([30.0444, 31.2357], 11);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap",
      }).addTo(this.map);

      this.drawnItems = new L.FeatureGroup();
      this.map.addLayer(this.drawnItems);

      const drawControl = new L.Control.Draw({
        edit: { featureGroup: this.drawnItems },
        draw: {
          polygon: {
            allowIntersection: false,
            showArea: true,
            shapeOptions: POLY_STYLE,
          },
          rectangle: false,
          circle: false,
          marker: false,
          polyline: false,
          circlemarker: false,
        },
      });
      this.map.addControl(drawControl);

      // Force map recalc after page-fade transition (200ms opacity)
      this.map.whenReady(() => {
        this.map?.invalidateSize();
        setTimeout(() => this.map?.invalidateSize(), 300);
      });

      /* CREATED — one polygon at a time */
      this.map.on(L.Draw.Event.CREATED, (e) => {
        this.drawnItems.clearLayers();
        const layer = e.layer;
        layer.setStyle(POLY_STYLE);
        this.drawnItems.addLayer(layer);
        this.updatePolygonFromLayer(layer);
      });

      /* EDITED — sync coordinates */
      this.map.on(L.Draw.Event.EDITED, (e) => {
        e.layers.eachLayer((layer) => this.updatePolygonFromLayer(layer));
      });

      /* DELETED — clear form polygon */
      this.map.on(L.Draw.Event.DELETED, () => {
        this.clearPolygon();
      });
    },

    updatePolygonFromLayer(layer) {
      const latlngs = layer.getLatLngs();
      const ring = latlngs[0] || latlngs;
      if (Array.isArray(ring)) {
        this.form.polygon = ring.map((p) => ({ lat: p.lat, lng: p.lng }));
        this.v.polygon = "";
      }
    },

    clearPolygon() {
      this.form.polygon = [];
      if (this.drawnItems) this.drawnItems.clearLayers();
    },

    fitPolygon() {
      if (!this.drawnItems || !this.map) return;
      try {
        const bounds = this.drawnItems.getBounds();
        if (bounds.isValid()) this.map.fitBounds(bounds, { padding: [40, 40] });
      } catch {
        /* empty FeatureGroup */
      }
    },

    /* ══ MAP SEARCH ════════════════════════════════════════════════════ */
    debouncedSearch() {
      this.searchResults = [];
      this.hoverIndex = -1;
      const q = this.searchQuery.trim();
      if (q.length < 3) return;
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.searchPlace(q), 400);
    },

    async searchPlace(q) {
      this.searching = true;
      try {
        let query = q;
        if (this.form.governorate) {
          query = `${q}, ${this.form.governorate}, Egypt`;
        }
        const res = await axios.get(
          "https://nominatim.openstreetmap.org/search",
          {
            params: { q: query, format: "json", limit: 6, countrycodes: "eg" },
          }
        );
        this.searchResults = res.data || [];
      } catch {
        this.searchResults = [];
      } finally {
        this.searching = false;
      }
    },

    selectPlace(result) {
      this.searchQuery = "";
      this.searchResults = [];
      this.hoverIndex = -1;
      const lat = parseFloat(result.lat);
      const lng = parseFloat(result.lon);
      if (this.map) {
        this.map.setView([lat, lng], 15);
      }
    },

    selectFirstResult() {
      if (this.searchResults.length > 0) {
        this.selectPlace(this.searchResults[0]);
      }
    },

    clearSearch() {
      this.searchQuery = "";
      this.searchResults = [];
      this.hoverIndex = -1;
    },

    /* ══ API ════════════════════════════════════════════════════════════ */
    async fetchZones() {
      this.zonesLoading = true;
      try {
        const res = await axios.get(API);
        let list = normalizeList(res);
        list = list.map((z) => ({ ...z, id: z.id || z._id }));
        this.zones = list;
      } catch (err) {
        store.showToast({
          type: "error",
          title: "Fetch Failed",
          message: err?.response?.data?.message || "Could not load zones.",
        });
        this.zones = [];
      } finally {
        this.zonesLoading = false;
      }
    },

    async saveZone() {
      if (!this.validateForm()) return;
      this.saving = true;
      try {
        if (this.isEditing) {
          await this.updateZone();
        } else {
          await this.createZone();
        }
        this.resetForm();
        await this.fetchZones();
      } catch (err) {
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Something went wrong. Please try again.";
        store.showToast({ type: "error", title: "Save Failed", message: msg });
      } finally {
        this.saving = false;
      }
    },

    async createZone() {
      const payload = this.buildPayload();
      await axios.post(API, payload);
      store.showToast({
        type: "success",
        title: "Zone Created",
        message: `Zone "${this.form.name}" created successfully.`,
      });
    },

    async updateZone() {
      const payload = this.buildPayload();
      await axios.put(`${API}${this.form.id}`, payload);
      store.showToast({
        type: "success",
        title: "Zone Updated",
        message: `Zone "${this.form.name}" updated successfully.`,
      });
    },

    async toggleZoneStatus(zone) {
      try {
        await axios.patch(`${API}${zone.id}/toggle`);
        zone.status = zone.status === "active" ? "inactive" : "active";
        store.showToast({
          type: "success",
          title: "Status Updated",
          message: `Zone "${zone.name}" is now ${zone.status}.`,
        });
      } catch (err) {
        store.showToast({
          type: "error",
          title: "Toggle Failed",
          message: err?.response?.data?.message || "Could not toggle status.",
        });
      }
    },

    async deleteZone(id, name) {
      await axios.delete(`${API}${id}`);
      store.showToast({
        type: "success",
        title: "Zone Deleted",
        message: `Zone "${name}" deleted successfully.`,
      });
    },

    buildPayload() {
      return {
        name: this.form.name,
        governorate: this.form.governorate,
        city: this.form.city,
        polygon: this.form.polygon,
        delivery_avg_fee_base: Number(this.form.delivery_avg_fee_base),
        delivery_highest_fee_base: Number(this.form.delivery_highest_fee_base),
        delivery_lowest_fee_base: Number(this.form.delivery_lowest_fee_base),
        delivery_fee_per_km: Number(this.form.delivery_fee_per_km),
      };
    },

    /* ══ VALIDATION ════════════════════════════════════════════════════ */
    validateForm() {
      let ok = true;
      this.v = {
        name: "",
        governorate: "",
        city: "",
        delivery_avg_fee_base: "",
        delivery_highest_fee_base: "",
        delivery_lowest_fee_base: "",
        delivery_fee_per_km: "",
        polygon: "",
      };

      if (!this.form.name || this.form.name.length < 3) {
        this.v.name = "Zone name must be at least 3 characters.";
        ok = false;
      }
      if (!this.form.governorate) {
        this.v.governorate = "Governorate is required.";
        ok = false;
      }
      if (!this.form.city) {
        this.v.city = "City is required.";
        ok = false;
      }
      if (
        this.form.delivery_avg_fee_base === "" ||
        this.form.delivery_avg_fee_base < 0
      ) {
        this.v.delivery_avg_fee_base = "Avg base fee must be 0 or more.";
        ok = false;
      }
      if (
        this.form.delivery_highest_fee_base === "" ||
        this.form.delivery_highest_fee_base < 0
      ) {
        this.v.delivery_highest_fee_base =
          "Highest base fee must be 0 or more.";
        ok = false;
      }
      if (
        this.form.delivery_lowest_fee_base === "" ||
        this.form.delivery_lowest_fee_base < 0
      ) {
        this.v.delivery_lowest_fee_base = "Lowest base fee must be 0 or more.";
        ok = false;
      }
      if (
        this.form.delivery_fee_per_km === "" ||
        this.form.delivery_fee_per_km < 0
      ) {
        this.v.delivery_fee_per_km = "Per KM fee must be 0 or more.";
        ok = false;
      }
      if (!this.form.polygon || this.form.polygon.length < 3) {
        this.v.polygon =
          "Please draw a polygon with at least 3 points on the map.";
        ok = false;
      }
      return ok;
    },

    clearV(field) {
      this.v[field] = "";
    },

    /* ══ CRUD HELPERS ══════════════════════════════════════════════════ */
    editZone(zone) {
      this.isEditing = true;
      this.form = {
        id: zone.id,
        name: zone.name,
        governorate: zone.governorate,
        city: zone.city,
        polygon: Array.isArray(zone.polygon) ? [...zone.polygon] : [],
        delivery_avg_fee_base: zone.delivery_avg_fee_base ?? 0,
        delivery_highest_fee_base: zone.delivery_highest_fee_base ?? 0,
        delivery_lowest_fee_base: zone.delivery_lowest_fee_base ?? 0,
        delivery_fee_per_km: zone.delivery_fee_per_km ?? 0,
      };
      this.v = {
        name: "",
        governorate: "",
        city: "",
        delivery_avg_fee_base: "",
        delivery_highest_fee_base: "",
        delivery_lowest_fee_base: "",
        delivery_fee_per_km: "",
        polygon: "",
      };

      // Show polygon on map
      this.$nextTick(() => {
        if (this.drawnItems) {
          this.drawnItems.clearLayers();
          if (this.form.polygon.length >= 3) {
            const poly = L.polygon(
              this.form.polygon.map((p) => [p.lat, p.lng]),
              POLY_STYLE
            );
            this.drawnItems.addLayer(poly);
            this.fitPolygon();
          }
        }
        this.map?.invalidateSize();
      });

      this.scrollToForm();
    },

    cancelEdit() {
      this.resetForm();
      this.map?.setView([30.0444, 31.2357], 11);
    },

    resetForm() {
      this.isEditing = false;
      this.saving = false;
      this.form = {
        id: null,
        name: "",
        governorate: "",
        city: "",
        polygon: [],
        delivery_avg_fee_base: 0,
        delivery_highest_fee_base: 0,
        delivery_lowest_fee_base: 0,
        delivery_fee_per_km: 0,
      };
      this.v = {
        name: "",
        governorate: "",
        city: "",
        delivery_avg_fee_base: "",
        delivery_highest_fee_base: "",
        delivery_lowest_fee_base: "",
        delivery_fee_per_km: "",
        polygon: "",
      };
      if (this.drawnItems) this.drawnItems.clearLayers();
    },

    confirmDeleteZone(zone) {
      this.zoneToDelete = zone;
      this.showDeleteConfirm = true;
    },

    async executeDeleteZone() {
      this.showDeleteConfirm = false;
      if (!this.zoneToDelete) return;
      const { id, name } = this.zoneToDelete;
      this.zoneToDelete = null;
      try {
        await this.deleteZone(id, name);
        await this.fetchZones();
      } catch (err) {
        const msg =
          err?.response?.data?.message || "Could not delete the zone.";
        store.showToast({
          type: "error",
          title: "Delete Failed",
          message: msg,
        });
      }
    },

    /* ══ VIEW MODAL ════════════════════════════════════════════════════ */
    viewZone(zone) {
      this.viewingZone = zone;
      this.showViewModal = true;

      this.$nextTick(() => {
        setTimeout(() => this.initViewMap(zone), 120);
      });
    },

    initViewMap(zone) {
      // Destroy old view map if exists
      if (this.viewMap) {
        this.viewMap.remove();
        this.viewMap = null;
        this.viewLayer = null;
      }

      const el = document.getElementById("view-map");
      if (!el) return;

      this.viewMap = L.map("view-map", {
        zoomControl: true,
        attributionControl: false,
      }).setView([30.0444, 31.2357], 11);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(this.viewMap);

      if (Array.isArray(zone.polygon) && zone.polygon.length >= 3) {
        this.viewLayer = L.polygon(
          zone.polygon.map((p) => [p.lat, p.lng]),
          { ...POLY_STYLE, weight: 3, fillOpacity: 0.25 }
        ).addTo(this.viewMap);
        try {
          this.viewMap.fitBounds(this.viewLayer.getBounds(), {
            padding: [30, 30],
          });
        } catch {
          /* */
        }
      }
    },

    closeViewModal() {
      this.showViewModal = false;
      if (this.viewMap) {
        this.viewMap.remove();
        this.viewMap = null;
        this.viewLayer = null;
      }
    },

    editZoneFromView(zone) {
      this.closeViewModal();
      this.$nextTick(() => this.editZone(zone));
    },

    /* ══ SORTING ═══════════════════════════════════════════════════════ */
    sortBy(field) {
      if (this.sortField === field) {
        this.sortDir = this.sortDir === "asc" ? "desc" : "asc";
      } else {
        this.sortField = field;
        this.sortDir = "asc";
      }
      this.page = 1;
    },

    sortIcon(field) {
      if (this.sortField !== field) return "bi bi-chevron-expand";
      return this.sortDir === "asc" ? "bi bi-chevron-up" : "bi bi-chevron-down";
    },

    /* ══ UTILS ═════════════════════════════════════════════════════════ */
    scrollToForm() {
      this.$el
        .querySelector(".form-card")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      // Re-render map tiles after scroll completes
      setTimeout(() => this.map?.invalidateSize(), 400);
    },

    formatDate(d) {
      if (!d) return "—";
      return new Date(d).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    },
  },
};
</script>

<style scoped>
/* ══ Page ════════════════════════════════════════════════════════════════ */
.availability-page {
  max-width: 1200px;
}
.header-actions {
  display: flex;
  gap: 10px;
}

/* ══ Stats ═══════════════════════════════════════════════════════════════ */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 14px;
  margin-bottom: 20px;
}
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (max-width: 700px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* ══ Form ════════════════════════════════════════════════════════════════ */
.form-card {
  margin-bottom: 20px;
}
.card-heading-with-icon {
  display: flex;
  align-items: center;
  gap: 10px;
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
.form-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
@media (max-width: 900px) {
  .form-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 600px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}

/* Validation */
.req {
  color: var(--danger);
}
.v-msg {
  font-size: 0.74rem;
  color: var(--danger);
  margin-top: 4px;
  display: block;
}
.input-error {
  border-color: var(--danger) !important;
}

/* ══ Map ═════════════════════════════════════════════════════════════════ */
.map-section {
  margin-bottom: 20px;
}
.map-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-secondary);
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  flex-wrap: wrap;
}
.map-hint {
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--text-muted);
  text-transform: none;
  letter-spacing: 0;
}
.polygon-ok {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--success);
  background: var(--success-bg);
  padding: 2px 10px;
  border-radius: 99px;
  text-transform: none;
  letter-spacing: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.leaflet-map {
  height: 380px;
  width: 100%;
  border-radius: var(--r-lg);
  overflow: hidden;
  border: 1.5px solid var(--border);
  transition: border-color 0.2s;
}
.mini-map {
  height: 240px;
}
.map-error {
  border-color: var(--danger);
}
:deep(.leaflet-container) {
  height: 100%;
  border-radius: var(--r-lg);
}

/* ══ Form actions ════════════════════════════════════════════════════════ */
.form-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}
.spinner-border {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid #fff;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ══ Filters ═════════════════════════════════════════════════════════════ */
.pcard-header {
  flex-wrap: wrap;
  gap: 12px;
}
.table-filters {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.search-wrap {
  min-width: 200px;
  max-width: 280px;
}
.filter-select {
  border: 1.5px solid var(--border);
  background: var(--bg);
  border-radius: var(--r-md);
  padding: 9px 12px;
  font-size: 0.84rem;
  color: var(--text-primary);
  font-family: var(--font-body);
  outline: none;
  cursor: pointer;
}
.filter-select:focus {
  border-color: var(--brand);
}

/* ══ Table ═══════════════════════════════════════════════════════════════ */
.count-badge {
  background: var(--brand-pale);
  color: var(--brand);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 99px;
  margin-left: 8px;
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
.zone-name-cell {
  display: flex;
  align-items: center;
  gap: 9px;
}
.zone-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--brand), var(--brand-light));
  flex-shrink: 0;
}
.text-secondary-sm {
  font-size: 0.875rem;
  color: var(--text-secondary);
}
.fee-value {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}
.table-actions {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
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
.btn-icon-sq.view:hover {
  color: var(--info);
  border-color: var(--info);
  background: var(--info-bg);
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

/* ══ Spin for refresh button ═════════════════════════════════════════════ */
.spin {
  animation: spin 0.8s linear infinite;
}

/* ══ View Modal ══════════════════════════════════════════════════════════ */
.modal-backdrop {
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
.view-modal {
  background: var(--bg-card);
  border: 1.5px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 24px 80px rgba(28, 25, 23, 0.18);
  width: 100%;
  max-width: 680px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.view-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
  flex-shrink: 0;
}
.view-modal-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--brand-pale);
  color: var(--brand);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
}
.modal-close-x {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg-card);
  color: var(--text-muted);
  font-size: 0.82rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}
.modal-close-x:hover {
  color: var(--danger);
  border-color: var(--danger);
  background: var(--danger-bg);
}

.view-modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 22px;
}
.view-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  margin-bottom: 20px;
}
@media (max-width: 480px) {
  .view-info-grid {
    grid-template-columns: 1fr;
  }
}
.view-info-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.view-info-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
}
.view-info-value {
  font-size: 0.9rem;
  color: var(--text-primary);
  font-weight: 500;
}
.fee-highlight {
  color: var(--brand);
  font-weight: 700;
}
.minimap-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.view-modal-foot {
  padding: 14px 22px 18px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-shrink: 0;
  background: var(--bg);
}

/* ══ Modal transitions ═══════════════════════════════════════════════════ */
.modal-fade-enter-active {
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.modal-fade-leave-active {
  transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
.modal-fade-enter-from .view-modal {
  transform: scale(0.96) translateY(12px);
}
.modal-fade-leave-to .view-modal {
  transform: scale(0.97);
}

/* ══ btn-sm ══════════════════════════════════════════════════════════════ */
.btn-sm {
  padding: 7px 14px;
  font-size: 0.8rem;
}

/* ══ Map search ═════════════════════════════════════════════════════════ */
.map-search-wrap {
  position: relative;
  margin-top: 10px;
}
.map-search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: 0.85rem;
  pointer-events: none;
  z-index: 1;
}
.map-search-input {
  width: 100%;
  padding: 9px 36px 9px 34px;
  font-size: 0.85rem;
  border: 1.5px solid var(--border);
  border-radius: var(--r-md);
  background: var(--bg);
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.2s;
}
.map-search-input:focus {
  border-color: var(--brand);
}
.map-search-clear {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 1rem;
  cursor: pointer;
  padding: 2px 6px;
  line-height: 1;
}
.map-search-clear:hover {
  color: var(--text-primary);
}
.map-search-spinner {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 14px;
  height: 14px;
  border-color: var(--text-muted);
  border-right-color: transparent;
}
.map-search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-top: none;
  border-radius: 0 0 var(--r-md) var(--r-md);
  max-height: 220px;
  overflow-y: auto;
  z-index: 1000;
  list-style: none;
  margin: 0;
  padding: 4px 0;
}
.map-search-results li {
  padding: 8px 14px;
  font-size: 0.8rem;
  cursor: pointer;
  color: var(--text-secondary);
  line-height: 1.35;
  border-bottom: 1px solid var(--border);
}
.map-search-results li:last-child {
  border-bottom: none;
}
.map-search-results li.hovered,
.map-search-results li:hover {
  background: var(--brand-pale);
  color: var(--brand);
}

/* ══ Status Badge ═════════════════════════════════════════════════════ */
.status-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: opacity 0.2s;
  user-select: none;
}
.status-badge:hover {
  opacity: 0.75;
}
.status-badge.active {
  background: rgba(22, 163, 74, 0.12);
  color: #16a34a;
  border: 1px solid rgba(22, 163, 74, 0.25);
}
.status-badge.inactive {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.2);
}
</style>
