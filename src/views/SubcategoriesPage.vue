<template>
  <div class="subcategories-page">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">Content</div>
        <h1 class="page-title">Subcategories</h1>
        <p class="page-subtitle">Manage subcategories across 5 languages.</p>
      </div>
      <button class="btn-brand" @click="openAddForm">
        <i class="bi bi-plus-lg"></i> Add Subcategory
      </button>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-icon"><i class="bi bi-diagram-3-fill"></i></div>
        <div class="stat-value">{{ items.length }}</div>
        <div class="stat-label">Total Subcategories</div>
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
          <i class="bi bi-tags-fill"></i>
        </div>
        <div class="stat-value">{{ categories.length }}</div>
        <div class="stat-label">Categories</div>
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
          <h5>{{ editingId ? "Edit Subcategory" : "Add New Subcategory" }}</h5>
        </div>
        <button class="btn-ghost cancel-btn" @click="closeForm">
          <i class="bi bi-x-lg"></i> Cancel
        </button>
      </div>
      <div class="pcard-body">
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
            <label class="field-label">Category</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-tags-fill"></i>
              <select class="field-select" v-model="form.categoryId">
                <option value="">-- Select Category --</option>
                <option
                  v-for="cat in categories"
                  :key="cat._id"
                  :value="cat._id"
                >
                  {{ cat.name || cat.english_name }}
                </option>
              </select>
            </div>
          </div>
          <div class="form-field">
            <label class="field-label">{{ activeLangLabel }} Name</label>
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-tag"></i>
              <input
                class="field-input"
                type="text"
                v-model="form[`${activeLang}_name`]"
                placeholder="Subcategory name"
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
          <div class="form-field image-field">
            <label class="field-label">Image</label>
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
            @click="updateItem"
            :disabled="!form.categoryId || uploading"
          >
            <i class="bi bi-check-lg"></i> Update Subcategory
          </button>
          <button
            v-else
            class="btn-brand"
            @click="addItem"
            :disabled="!form.categoryId || uploading"
          >
            <i class="bi bi-plus-lg"></i> Add Subcategory
          </button>
        </div>
      </div>
    </div>

    <div class="pcard">
      <div class="pcard-header">
        <h5>
          All Subcategories <span class="count-badge">{{ items.length }}</span>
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
          <div class="search-field" v-if="items.length > 0">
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
          <div v-for="n in 3" :key="n" class="skeleton-row">
            <div class="skeleton skeleton-cell w-10"></div>
            <div class="skeleton skeleton-cell w-35"></div>
            <div class="skeleton skeleton-cell w-25"></div>
            <div class="skeleton skeleton-cell w-15"></div>
            <div class="skeleton skeleton-cell w-10"></div>
          </div>
        </div>
        <div v-else-if="!filteredItems.length" class="empty-state">
          <div class="empty-state-icon"><i class="bi bi-diagram-3"></i></div>
          <h6>
            {{
              items.length === 0 ? "No subcategories yet" : "No results found"
            }}
          </h6>
          <p>
            {{
              items.length === 0
                ? "Add your first subcategory using the form above."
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
                <th>Category</th>
                <th>Languages</th>
                <th style="width: 90px; text-align: right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in filteredItems" :key="item._id">
                <td>
                  <div class="dish-thumb">
                    <img
                      :src="item.image || 'https://placehold.co/60x60?text=N'"
                      @error="
                        $event.target.src = 'https://placehold.co/60x60?text=N'
                      "
                    />
                  </div>
                </td>
                <td class="dish-name-cell">
                  <span class="dish-name">{{ getNameInLang(item) }}</span>
                </td>
                <td>
                  <span class="badge-pill badge-category">{{
                    getCategoryName(item.categoryId)
                  }}</span>
                </td>
                <td>
                  <div class="lang-chips">
                    <span
                      v-for="l in availableLangs(item)"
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
                    @click="startEdit(item)"
                    title="Edit"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button
                    class="btn-icon-sq danger"
                    @click="confirmDelete(item)"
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
      title="Delete Subcategory"
      :message="`Delete '${
        getNameInLang(confirmTarget || {}) || 'this subcategory'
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
  name: "SubcategoriesPage",
  components: { ConfirmDialog },
  data() {
    return {
      languages: LANGUAGES,
      activeLang: "english",
      displayLang: "english",
      form: this.emptyForm(),
      items: [],
      categories: [],
      searchQ: "",
      loading: false,
      uploading: false,
      editingId: null,
      imagePreview: null,
      showForm: false,
      confirmVisible: false,
      confirmTarget: null,
      apiEndpoint: "/api/v1/subcategories",
      imagesEndpoint: "/api/v2/images/dish-image",
      catEndpoint: "/api/v1/categories",
    };
  },
  computed: {
    activeLangLabel() {
      return LANGUAGES.find((l) => l.key === this.activeLang)?.label || "";
    },
    displayLangLabel() {
      return LANGUAGES.find((l) => l.key === this.displayLang)?.label || "";
    },
    filteredItems() {
      if (!this.searchQ.trim()) return this.items;
      const q = this.searchQ.toLowerCase();
      return this.items.filter((d) => {
        for (const l of LANGUAGES) {
          const name = d[`${l.key}_name`];
          if (name && name.toLowerCase().includes(q)) return true;
        }
        const cat = this.getCategoryName(d.categoryId);
        if (cat && cat.toLowerCase().includes(q)) return true;
        return false;
      });
    },
  },
  mounted() {
    this.fetchItems();
    this.fetchCategories();
  },
  methods: {
    emptyForm() {
      const f = { categoryId: "", image: "" };
      for (const l of LANGUAGES) {
        f[`${l.key}_name`] = "";
        f[`${l.key}_description`] = "";
      }
      return f;
    },
    async fetchItems() {
      this.loading = true;
      try {
        const res = await axios.get(this.apiEndpoint);
        const data = res.data.response || res.data;
        this.items = Array.isArray(data)
          ? data.map((d) => ({ ...d, _id: d._id || d.id }))
          : [];
      } catch {
        this.items = [];
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to load subcategories.",
        });
      } finally {
        this.loading = false;
      }
    },
    async fetchCategories() {
      try {
        const res = await axios.get(this.catEndpoint);
        const data = res.data.response || res.data;
        this.categories = Array.isArray(data)
          ? data.map((c) => ({ ...c, _id: c._id || c.id }))
          : [];
      } catch {
        this.categories = [];
      }
    },
    getCategoryName(ref) {
      if (!ref) return "—";
      if (typeof ref === "object" && ref !== null)
        return ref.name || ref.english_name || "—";
      const found = this.categories.find((c) => String(c._id) === String(ref));
      return found ? found[`${this.displayLang}_name`] || found.name : "—";
    },
    getNameInLang(item) {
      if (!item) return "";
      return item[`${this.displayLang}_name`] || item.name || "";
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
    availableLangs(item) {
      const langs = LANGUAGES.filter((l) => item[`${l.key}_name`]).map(
        (l) => l.key
      );
      if (langs.length === 0 && item.name) langs.push("english");
      return langs;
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
        const res = await axios.post(this.imagesEndpoint, fd);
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
        categoryId: this.form.categoryId || undefined,
        image: this.form.image || undefined,
      };
      for (const l of LANGUAGES) {
        const name = (this.form[`${l.key}_name`] || "").trim();
        if (name) payload[`${l.key}_name`] = name;
        const desc = (this.form[`${l.key}_description`] || "").trim();
        if (desc) payload[`${l.key}_description`] = desc;
      }
      return payload;
    },
    async addItem() {
      if (!this.form.categoryId || this.uploading) return;
      try {
        await axios.post(this.apiEndpoint, this.buildPayload());
        store.showToast({
          type: "success",
          title: "Created",
          message: "Subcategory added successfully.",
        });
        this.closeForm();
        this.fetchItems();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to create subcategory.",
        });
      }
    },
    startEdit(item) {
      this.editingId = item._id;
      const f = this.emptyForm();
      for (const key of Object.keys(item)) {
        if (key in f) f[key] = item[key];
      }

      if (typeof item.categoryId === "object" && item.categoryId !== null) {
        f.categoryId = item.categoryId._id || item.categoryId.id || "";
      } else {
        f.categoryId = item.categoryId || "";
      }

      // If item has only `name` (legacy) and no language-specific field, pre-fill english_name
      if (item.name && !f.english_name) f.english_name = item.name;
      this.form = f;
      this.imagePreview = null;
      this.activeLang = "english";
      this.showForm = true;
    },
    async updateItem() {
      if (!this.editingId || !this.form.categoryId || this.uploading) return;
      try {
        await axios.put(
          `${this.apiEndpoint}/${this.editingId}`,
          this.buildPayload()
        );
        store.showToast({
          type: "success",
          title: "Updated",
          message: "Subcategory updated.",
        });
        this.closeForm();
        this.fetchItems();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to update subcategory.",
        });
      }
    },
    confirmDelete(item) {
      this.confirmTarget = item;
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
          message: "Subcategory deleted.",
        });
        if (this.editingId === target._id) this.closeForm();
        this.fetchItems();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to delete subcategory.",
        });
      }
    },
  },
};
</script>

<style scoped>
.subcategories-page {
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
.field-icon-wrap .field-textarea {
  padding-left: 40px;
}
@media (max-width: 700px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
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
.w-25 {
  width: 25%;
}
.w-35 {
  width: 35%;
}
</style>
