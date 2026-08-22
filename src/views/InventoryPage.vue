<template>
  <div class="inventory-page">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">Kitchen</div>
        <h1 class="page-title">Dish Inventory</h1>
        <p class="page-subtitle">
          Manage all dishes across 5 languages: English, Arabic, Spanish,
          French, Chinese.
        </p>
      </div>
      <button class="btn-brand" @click="openAddForm">
        <i class="bi bi-plus-lg"></i> Add Dish
      </button>
    </div>

    <!-- Stats -->
    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-icon"><i class="bi bi-box-seam-fill"></i></div>
        <div class="stat-value">{{ dishes.length }}</div>
        <div class="stat-label">Total Dishes</div>
      </div>
      <div class="stat-card">
        <div
          class="stat-icon"
          style="background: var(--info-bg); color: var(--info)"
        >
          <i class="bi bi-globe2"></i>
        </div>
        <div class="stat-value">{{ languages.length }}</div>
        <div class="stat-label">Languages</div>
      </div>
      <div class="stat-card">
        <div
          class="stat-icon"
          style="background: var(--success-bg); color: var(--success)"
        >
          <i class="bi bi-diagram-3"></i>
        </div>
        <div class="stat-value">{{ subcategories.length }}</div>
        <div class="stat-label">Subcategories</div>
      </div>
    </div>

    <!-- Add / Edit Form -->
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
          <h5>{{ editingId ? "Edit Dish" : "Add New Dish" }}</h5>
        </div>
        <button class="btn-ghost cancel-btn" @click="closeForm">
          <i class="bi bi-x-lg"></i> Cancel
        </button>
      </div>
      <div class="pcard-body">
        <!-- Language tabs -->
        <div class="lang-tabs">
          <button
            v-for="l in languages"
            :key="l.key"
            class="lang-tab"
            :class="{ active: activeLang === l.key }"
            @click="activeLang = l.key"
          >
            <span class="lang-flag">{{ l.flag }}</span> {{ l.label }}
          </button>
        </div>

        <div class="form-grid">
          <div class="form-field">
            <label class="field-label">{{ activeLangLabel }} Name *</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-tag"></i>
              <input
                class="field-input"
                type="text"
                v-model="form[`${activeLang}_name`]"
                placeholder="Dish name"
              />
            </div>
          </div>
          <div class="form-field">
            <label class="field-label">{{ activeLangLabel }} Description</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-text-paragraph"></i>
              <input
                class="field-input"
                type="text"
                v-model="form[`${activeLang}_description`]"
                placeholder="Short description"
              />
            </div>
          </div>
          <div class="form-field">
            <label class="field-label"
              >{{ activeLangLabel }} Optional Notes</label
            >
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-info-circle"></i>
              <input
                class="field-input"
                type="text"
                v-model="form[`${activeLang}_optional`]"
                placeholder="Optional notes"
              />
            </div>
          </div>
          <div class="form-field">
            <label class="field-label"
              >{{ activeLangLabel }} Ingredients (one per line)</label
            >
            <textarea
              class="field-input field-textarea"
              v-model="ingredientsText"
              rows="4"
              placeholder="Ingredient 1&#10;Ingredient 2"
            ></textarea>
          </div>
          <div class="form-field">
            <label class="field-label"
              >{{ activeLangLabel }} Recipe Steps (one per line)</label
            >
            <textarea
              class="field-input field-textarea"
              v-model="recipeStepsText"
              rows="4"
              placeholder="Step 1&#10;Step 2"
            ></textarea>
          </div>
          <div class="form-field">
            <label class="field-label"
              >{{ activeLangLabel }} Optional Notes (one per line)</label
            >
            <textarea
              class="field-input field-textarea"
              v-model="optionalText"
              rows="3"
              placeholder="Optional note 1&#10;Optional note 2"
            ></textarea>
          </div>
          <div class="form-field">
            <label class="field-label">Subcategory</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-diagram-3"></i>
              <select class="field-select" v-model="form.Subcategory_id">
                <option value="">-- Select Subcategory --</option>
                <option
                  v-for="sub in subcategories"
                  :key="sub.id"
                  :value="sub.id"
                >
                  {{ sub[`${displayLang}_name`] || sub.name }}
                </option>
              </select>
            </div>
          </div>
          <div class="form-field">
            <label class="field-label">Price</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-currency-dollar"></i>
              <input
                class="field-input"
                type="number"
                step="0.01"
                min="0"
                v-model.number="form.price"
                placeholder="0.00"
              />
            </div>
          </div>
          <div class="form-field">
            <label class="field-label">Unit Type</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-balance-scale"></i>
              <select class="field-select" v-model="form.unit_type">
                <option value="pieces">Pieces</option>
                <option value="kg">Kilograms (kg)</option>
              </select>
            </div>
          </div>
          <div class="form-field image-field">
            <label class="field-label">Dish Image</label>
            <div class="image-upload-row">
              <div class="image-preview" v-if="form.image || imagePreview">
                <img :src="imagePreview || form.image" alt="Preview" />
                <button class="remove-img" @click="removeImage" type="button">
                  <i class="bi bi-x"></i>
                </button>
              </div>
              <label class="upload-btn" :class="{ uploading }">
                <i class="bi bi-cloud-arrow-up"></i>
                <span>{{ uploading ? "Uploading..." : "Choose Image" }}</span>
                <input
                  type="file"
                  accept="image/*"
                  @change="handleImageUpload"
                  hidden
                />
              </label>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button
            v-if="editingId"
            class="btn-brand"
            @click="updateDish"
            :disabled="!isFormValid || uploading"
          >
            <i class="bi bi-check-lg"></i> Update Dish
          </button>
          <button
            v-else
            class="btn-brand"
            @click="addDish"
            :disabled="!isFormValid || uploading"
          >
            <i class="bi bi-plus-lg"></i> Add Dish
          </button>
        </div>
      </div>
    </div>

    <!-- Dishes Table -->
    <div class="pcard">
      <div class="pcard-header">
        <h5>
          All Dishes <span class="count-badge">{{ dishes.length }}</span>
        </h5>
        <div class="header-actions">
          <div class="lang-selector-sm">
            <i class="bi bi-globe2"></i>
            <select v-model="displayLang" class="lang-select-sm">
              <option v-for="l in languages" :key="l.key" :value="l.key">
                {{ l.label }}
              </option>
            </select>
          </div>
          <div class="search-field" v-if="dishes.length > 0">
            <i class="bi bi-search search-ico-sm"></i>
            <input
              type="text"
              v-model="searchQ"
              placeholder="Filter..."
              class="search-inp-sm"
            />
          </div>
        </div>
      </div>
      <div class="pcard-body no-pad">
        <div v-if="loading" class="loading-panel">
          <div v-for="n in 4" :key="n" class="skeleton-row">
            <div class="skeleton skeleton-cell w-10"></div>
            <div class="skeleton skeleton-cell w-40"></div>
            <div class="skeleton skeleton-cell w-20"></div>
            <div class="skeleton skeleton-cell w-15"></div>
            <div class="skeleton skeleton-cell w-10"></div>
          </div>
        </div>
        <div v-else-if="!filteredDishes.length" class="empty-state">
          <div class="empty-state-icon"><i class="bi bi-box-seam"></i></div>
          <h6>
            {{ dishes.length === 0 ? "No dishes yet" : "No results found" }}
          </h6>
          <p>
            {{
              dishes.length === 0
                ? "Add your first dish using the form above."
                : "Try a different search term."
            }}
          </p>
        </div>
        <div v-else class="table-responsive">
          <table class="premium-table">
            <thead>
              <tr>
                <th style="width: 64px">Image</th>
                <th>Name ({{ displayLangLabel }})</th>
                <th>Subcategory</th>
                <th>Price</th>
                <th>Unit</th>
                <th>Languages</th>
                <th style="width: 90px; text-align: right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="dish in filteredDishes" :key="dish._id">
                <td>
                  <div class="dish-thumb">
                    <img
                      :src="dish.image || 'https://placehold.co/60x60?text=N'"
                      @error="
                        $event.target.src = 'https://placehold.co/60x60?text=N'
                      "
                    />
                  </div>
                </td>
                <td class="dish-name-cell">
                  <span class="dish-name">{{ getNameInLang(dish) }}</span>
                  <span class="dish-name-fallback" v-if="!getNameInLang(dish)"
                    >—</span
                  >
                </td>
                <td>
                  <span class="badge-pill badge-category">{{
                    getSubcategoryName(dish.Subcategory_id)
                  }}</span>
                </td>
                <td>
                  <span class="dish-price">{{
                    dish.price ? "$" + Number(dish.price).toFixed(2) : "—"
                  }}</span>
                </td>
                <td>
                  <span
                    class="badge-pill"
                    :class="dish.unit_type === 'kg' ? 'badge-kg' : 'badge-pcs'"
                    >{{ dish.unit_type === "kg" ? "kg" : "pcs" }}</span
                  >
                </td>
                <td>
                  <div class="lang-chips">
                    <span
                      v-for="l in availableLangs(dish)"
                      :key="l"
                      class="lang-chip"
                      :title="getLangLabel(l)"
                      >{{ langAbbr(l) }}</span
                    >
                  </div>
                </td>
                <td style="text-align: right; white-space: nowrap">
                  <button
                    class="btn-icon-sq edit"
                    @click="startEdit(dish)"
                    title="Edit"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button
                    class="btn-icon-sq danger"
                    @click="confirmDelete(dish)"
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
      title="Delete Dish"
      :message="`Delete '${
        getNameInLang(confirmTarget || {}) || 'this dish'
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

const LANGUAGES = [
  { key: "english", label: "English", flag: "🇬🇧" },
  { key: "arabic", label: "Arabic", flag: "🇸🇦" },
  { key: "spanish", label: "Spanish", flag: "🇪🇸" },
  { key: "french", label: "French", flag: "🇫🇷" },
  { key: "chinese", label: "Chinese", flag: "🇨🇳" },
];

export default {
  name: "InventoryPage",
  components: { ConfirmDialog },
  data() {
    return {
      languages: LANGUAGES,
      activeLang: "english",
      displayLang: "english",
      form: this.emptyForm(),
      dishes: [],
      subcategories: [],
      searchQ: "",
      loading: false,
      uploading: false,
      editingId: null,
      imagePreview: null,
      showForm: false,
      confirmVisible: false,
      confirmTarget: null,
      apiEndpoint: "/api/v1/dishes",
      imagesEndpoint: "/api/v2/images/dish-image",
      subcatEndpoint: "/api/v1/subcategories",
    };
  },
  computed: {
    activeLangLabel() {
      return LANGUAGES.find((l) => l.key === this.activeLang)?.label || "";
    },
    displayLangLabel() {
      return LANGUAGES.find((l) => l.key === this.displayLang)?.label || "";
    },
    isFormValid() {
      return (this.form.english_name || "").trim().length > 0;
    },
    ingredientsText: {
      get() {
        const arr = this.form[`${this.activeLang}_ingredients`];
        return Array.isArray(arr) ? arr.join("\n") : "";
      },
      set(val) {
        this.form[`${this.activeLang}_ingredients`] = val
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      },
    },
    recipeStepsText: {
      get() {
        const arr = this.form[`${this.activeLang}_Recipe_steps`];
        return Array.isArray(arr) ? arr.join("\n") : "";
      },
      set(val) {
        this.form[`${this.activeLang}_Recipe_steps`] = val
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      },
    },
    optionalText: {
      get() {
        const arr = this.form[`${this.activeLang}_optional`];
        return Array.isArray(arr) ? arr.join("\n") : "";
      },
      set(val) {
        this.form[`${this.activeLang}_optional`] = val
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      },
    },
    filteredDishes() {
      if (!this.searchQ.trim()) return this.dishes;
      const q = this.searchQ.toLowerCase();
      return this.dishes.filter((d) => {
        for (const l of LANGUAGES) {
          const name = d[`${l.key}_name`];
          if (name && name.toLowerCase().includes(q)) return true;
        }
        const sub = this.getSubcategoryName(d.Subcategory_id);
        if (sub && sub.toLowerCase().includes(q)) return true;
        return false;
      });
    },
  },
  mounted() {
    this.fetchDishes();
    this.fetchSubcategories();
  },
  methods: {
    emptyForm() {
      const f = {
        Subcategory_id: "",
        image: "",
        price: 0,
        unit_type: "pieces",
      };
      for (const l of LANGUAGES) {
        f[`${l.key}_name`] = "";
        f[`${l.key}_description`] = "";
        f[`${l.key}_optional`] = [];
        f[`${l.key}_ingredients`] = [];
        f[`${l.key}_Recipe_steps`] = [];
      }
      return f;
    },
    async fetchDishes() {
      this.loading = true;
      try {
        const res = await axios.get(this.apiEndpoint);
        const data = res.data?.dishes ?? res.data?.response ?? res.data;
        if (Array.isArray(data)) {
          this.dishes = data.map((d) => ({ ...d, _id: d._id || d.id }));
        } else if (data && typeof data === "object") {
          const nested = data.data || data.result || data.records || data.items;
          this.dishes = Array.isArray(nested)
            ? nested.map((d) => ({ ...d, _id: d._id || d.id }))
            : [];
        } else {
          this.dishes = [];
        }
      } catch (e) {
        this.dishes = [];
        store.showToast({
          type: "error",
          title: "Error",
          message: `Failed to load dishes: ${
            e?.response?.status || e?.message || "Unknown error"
          }`,
        });
      } finally {
        this.loading = false;
      }
    },
    async fetchSubcategories() {
      try {
        const res = await axios.get(this.subcatEndpoint);
        const data = res.data.response || res.data;
        this.subcategories = Array.isArray(data)
          ? data.map((s) => ({ ...s, id: s._id || s.id, name: s.name || "" }))
          : [];
      } catch {
        this.subcategories = [];
      }
    },
    getSubcategoryName(ref) {
      if (!ref) return "—";
      const lang = this.displayLang;
      if (typeof ref === "object" && ref !== null)
        return ref[`${lang}_name`] || ref.name || "—";
      const found = this.subcategories.find(
        (s) => String(s.id) === String(ref)
      );
      return found ? found[`${lang}_name`] || found.name || "—" : "—";
    },
    getNameInLang(dish) {
      if (!dish) return "";
      const key = `${this.displayLang}_name`;
      return dish[key] || "";
    },
    getLangLabel(key) {
      return LANGUAGES.find((l) => l.key === key)?.label || key;
    },
    langAbbr(key) {
      const map = {
        arabic: "AR",
        english: "EN",
        spanish: "ES",
        french: "FR",
        chinese: "ZH",
      };
      return map[key] || key.slice(0, 2).toUpperCase();
    },
    availableLangs(dish) {
      return LANGUAGES.filter((l) => dish[`${l.key}_name`]).map((l) => l.key);
    },
    openAddForm() {
      this.editingId = null;
      this.form = this.emptyForm();
      this.imagePreview = null;
      this.activeLang = "english";
      this.showForm = true;
    },
    closeForm() {
      this.showForm = false;
      this.editingId = null;
      this.form = this.emptyForm();
      this.imagePreview = null;
    },
    async handleImageUpload(e) {
      const file = e.target.files[0];
      if (!file) return;
      this.uploading = true;
      try {
        const fd = new FormData();
        fd.append("image", file);
        const res = await axios.post(this.imagesEndpoint, fd, {
          timeout: 30000,
        });
        const url =
          res.data?.data?.URL ||
          res.data?.data?.url ||
          res.data?.data?.image ||
          "";
        if (url) {
          this.form.image = url;
          this.imagePreview = null;
        }
        store.showToast({
          type: "success",
          title: "Uploaded",
          message: "Image uploaded.",
        });
      } catch {
        store.showToast({
          type: "error",
          title: "Upload Failed",
          message: "Could not upload image.",
        });
      } finally {
        this.uploading = false;
        e.target.value = "";
      }
    },
    removeImage() {
      this.form.image = "";
      this.imagePreview = null;
    },
    buildPayload() {
      const payload = {
        Subcategory_id: this.form.Subcategory_id || undefined,
        image: this.form.image || undefined,
        price: this.form.price > 0 ? this.form.price : undefined,
        unit_type: this.form.unit_type || undefined,
      };
      for (const l of LANGUAGES) {
        const name = (this.form[`${l.key}_name`] || "").trim();
        if (name) payload[`${l.key}_name`] = name;
        const desc = (this.form[`${l.key}_description`] || "").trim();
        if (desc) payload[`${l.key}_description`] = desc;
        const opt = this.form[`${l.key}_optional`];
        if (Array.isArray(opt) && opt.length > 0)
          payload[`${l.key}_optional`] = opt;
        const ings = this.form[`${l.key}_ingredients`];
        if (Array.isArray(ings) && ings.length > 0)
          payload[`${l.key}_ingredients`] = ings;
        const steps = this.form[`${l.key}_Recipe_steps`];
        if (Array.isArray(steps) && steps.length > 0)
          payload[`${l.key}_Recipe_steps`] = steps;
      }
      return payload;
    },
    async addDish() {
      if (!this.isFormValid || this.uploading) return;
      try {
        await axios.post(this.apiEndpoint, this.buildPayload());
        store.showToast({
          type: "success",
          title: "Dish Created",
          message: "Dish added successfully.",
        });
        this.closeForm();
        this.fetchDishes();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to create dish.",
        });
      }
    },
    startEdit(dish) {
      this.editingId = dish._id;
      this.form = { ...this.emptyForm() };
      for (const key of Object.keys(dish)) {
        if (key in this.form) this.form[key] = dish[key];
      }

      if (
        typeof dish.Subcategory_id === "object" &&
        dish.Subcategory_id !== null
      ) {
        this.form.Subcategory_id =
          dish.Subcategory_id._id || dish.Subcategory_id.id || "";
      } else {
        this.form.Subcategory_id = dish.Subcategory_id || "";
      }

      this.imagePreview = null;
      this.activeLang = "english";
      this.showForm = true;
    },
    async updateDish() {
      if (!this.isFormValid || !this.editingId || this.uploading) return;
      try {
        await axios.put(
          `${this.apiEndpoint}/${this.editingId}`,
          this.buildPayload()
        );
        store.showToast({
          type: "success",
          title: "Updated",
          message: "Dish updated.",
        });
        this.closeForm();
        this.fetchDishes();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to update dish.",
        });
      }
    },
    confirmDelete(dish) {
      this.confirmTarget = dish;
      this.confirmVisible = true;
    },
    async executeDelete() {
      this.confirmVisible = false;
      if (!this.confirmTarget) return;
      const target = this.confirmTarget;
      this.confirmTarget = null;
      try {
        await axios.delete(`${this.apiEndpoint}/${target._id}`);
        store.showToast({
          type: "success",
          title: "Deleted",
          message: "Dish deleted.",
        });
        if (this.editingId === target._id) this.closeForm();
        this.fetchDishes();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to delete dish.",
        });
      }
    },
  },
};
</script>

<style scoped>
.inventory-page {
  max-width: 1100px;
}
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}
.stats-row .stat-icon {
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

/* Language tabs */
.lang-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.lang-tab {
  padding: 7px 14px;
  border-radius: var(--r-md);
  border: 1.5px solid var(--border);
  background: var(--bg-input);
  color: var(--text-secondary);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: var(--font-body);
}
.lang-tab:hover {
  border-color: var(--brand-light);
  color: var(--brand);
}
.lang-tab.active {
  background: var(--brand-pale);
  border-color: var(--brand);
  color: var(--brand);
  box-shadow: 0 0 0 2px var(--brand-glow);
}
.lang-flag {
  margin-right: 5px;
}

/* Form grid */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.image-field {
  grid-column: 1 / -1;
}
.form-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}
.field-textarea {
  resize: vertical;
  min-height: 90px;
  font-family: var(--font-body);
  line-height: 1.5;
}
.field-icon-wrap .field-textarea {
  padding-left: 40px;
}

@media (max-width: 700px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}

/* Image upload */
.image-upload-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.image-preview {
  position: relative;
  width: 100px;
  height: 70px;
  border-radius: 10px;
  overflow: hidden;
  border: 2px solid var(--border);
  flex-shrink: 0;
}
.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.remove-img {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  cursor: pointer;
}
.upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: var(--r-md);
  border: 2px dashed var(--border);
  background: var(--bg);
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.upload-btn:hover {
  border-color: var(--brand);
  color: var(--brand);
  background: var(--brand-pale);
}
.upload-btn.uploading {
  opacity: 0.6;
  pointer-events: none;
}

/* Header actions */
.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.lang-selector-sm {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: var(--r-md);
  padding: 6px 10px;
  font-size: 0.8rem;
  color: var(--text-muted);
}
.lang-select-sm {
  border: none;
  background: none;
  outline: none;
  font-size: 0.8rem;
  color: var(--text-primary);
  font-weight: 600;
  cursor: pointer;
  font-family: var(--font-body);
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

/* Table */
.dish-thumb {
  width: 48px;
  height: 48px;
  border-radius: var(--r-sm);
  overflow: hidden;
  border: 1.5px solid var(--border);
}
.dish-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.dish-name-cell {
  min-width: 140px;
}
.dish-name {
  font-weight: 650;
  color: var(--text-primary);
  font-size: 0.9rem;
}
.dish-name-fallback {
  color: var(--text-muted);
}

/* Language chips */
.lang-chips {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.lang-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 22px;
  border-radius: 5px;
  background: var(--brand-pale);
  color: var(--brand);
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.03em;
}

/* Loading skeleton rows */
.loading-panel {
  padding: 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.skeleton-row {
  display: flex;
  gap: 16px;
}
.skeleton-cell {
  height: 24px;
  border-radius: 6px;
}
.w-10 {
  width: 10%;
}
.w-15 {
  width: 15%;
}
.w-20 {
  width: 20%;
}
.w-40 {
  width: 40%;
}
</style>
