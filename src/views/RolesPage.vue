<template>
  <div class="roles-page">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-eyebrow">Access Control</div>
        <h1 class="page-title">Roles</h1>
        <p class="page-subtitle">
          Manage user roles across all supported languages.
        </p>
      </div>
      <button class="btn-brand" @click="openCreateModal">
        <i class="bi bi-plus-lg"></i> Add Role
      </button>
    </div>

    <div class="lang-tabs">
      <button
        v-for="lang in languages"
        :key="lang.key"
        class="lang-tab"
        :class="{ active: activeLang === lang.key }"
        @click="switchLanguage(lang.key)"
      >
        {{ lang.label }}
      </button>
    </div>

    <div class="pcard">
      <div class="pcard-header">
        <h5>
          {{ activeLangLabel }} Roles
          <span class="count-badge">{{ roles.length }}</span>
        </h5>
        <div class="search-field" v-if="roles.length > 0">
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
        <div v-if="loading" class="loading-rows" style="padding: 16px">
          <div v-for="n in 4" :key="n" class="loading-row">
            <div class="skeleton" style="height: 13px; width: 40px"></div>
            <div
              class="skeleton"
              style="height: 13px; width: 200px; flex: 1"
            ></div>
            <div class="skeleton" style="height: 13px; width: 120px"></div>
            <div class="skeleton" style="height: 28px; width: 72px"></div>
          </div>
        </div>
        <div v-else-if="!filteredRoles.length" class="empty-state">
          <div class="empty-state-icon"><i class="bi bi-person-badge"></i></div>
          <h6>
            {{ roles.length === 0 ? "No roles yet" : "No results found" }}
          </h6>
          <p>
            {{
              roles.length === 0
                ? "Add your first role using the button above."
                : "Try a different search term."
            }}
          </p>
        </div>
        <div v-else class="table-responsive">
          <table class="premium-table">
            <thead>
              <tr>
                <th style="width: 80px">ID</th>
                <th style="width: 64px">Image</th>
                <th>Name</th>
                <th>Description</th>
                <th
                  style="width: 140px; text-align: right; padding-right: 20px"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="role in filteredRoles"
                :key="role.id"
                :class="{ 'editing-row': editingId === role.id }"
              >
                <td>
                  <span class="id-badge">#{{ shortId(role.id) }}</span>
                </td>
                <td>
                  <div class="dish-thumb">
                    <img
                      :src="
                        role.imageUrl || 'https://placehold.co/60x60?text=R'
                      "
                      @error="
                        $event.target.src = 'https://placehold.co/60x60?text=R'
                      "
                    />
                  </div>
                </td>
                <td>
                  <div class="role-name-row">
                    <span class="role-dot"></span>
                    <span class="role-name">{{ role.name }}</span>
                  </div>
                </td>
                <td>
                  <span class="desc-text">{{
                    role.description || "\u2014"
                  }}</span>
                </td>
                <td>
                  <div class="table-actions">
                    <button
                      class="btn-icon-sq edit"
                      @click="openEditModal(role)"
                      title="Edit"
                    >
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button
                      class="btn-icon-sq danger"
                      @click="confirmDelete(role)"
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
      </div>
    </div>

    <ModalPanel
      :visible="modalVisible"
      :title="editingId ? 'Edit Role' : 'Add Role'"
      :icon="editingId ? 'bi bi-pencil-fill' : 'bi bi-plus-circle-fill'"
      size="xl"
      @close="closeModal"
    >
      <div class="modal-form">
        <div class="form-lang-tabs">
          <button
            v-for="lang in languages"
            :key="lang.key"
            class="form-lang-tab"
            :class="{ active: formLang === lang.key }"
            @click="formLang = lang.key"
          >
            {{ lang.label }}
          </button>
        </div>

        <div
          v-for="lang in languages"
          :key="lang.key"
          v-show="formLang === lang.key"
          class="form-lang-section"
        >
          <div class="form-group">
            <label class="field-label"
              >Name <span class="lang-badge">{{ lang.label }}</span></label
            >
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-translate"></i>
              <input
                class="field-input"
                type="text"
                v-model="form[lang.fieldPrefix + '_name']"
                :placeholder="'Role name in ' + lang.label"
              />
            </div>
          </div>
          <div class="form-group">
            <label class="field-label"
              >Description
              <span class="lang-badge">{{ lang.label }}</span></label
            >
            <div class="field-icon-wrap">
              <i class="field-icon bi bi-card-text"></i>
              <textarea
                class="field-input field-textarea"
                v-model="form[lang.fieldPrefix + '_Description']"
                :placeholder="'Role description in ' + lang.label"
                rows="2"
              ></textarea>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="field-label">Image</label>
          <div class="image-upload-row">
            <div class="image-preview" v-if="form.imageUrl || imagePreview">
              <img :src="imagePreview || form.imageUrl" alt="Preview" />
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
          <div class="field-icon-wrap" style="margin-top: 8px">
            <i class="field-icon bi bi-image"></i>
            <input
              class="field-input"
              type="url"
              v-model="form.imageUrl"
              placeholder="https://example.com/role-icon.png"
            />
          </div>
        </div>
      </div>

      <template #footer>
        <button class="btn-ghost" @click="closeModal">Cancel</button>
        <button
          class="btn-brand"
          @click="editingId ? updateRole() : createRole()"
        >
          <i :class="editingId ? 'bi bi-check-lg' : 'bi bi-plus-lg'"></i>
          {{ editingId ? "Update Role" : "Create Role" }}
        </button>
      </template>
    </ModalPanel>

    <ConfirmDialog
      :visible="confirmVisible"
      title="Delete Role"
      :message="
        'Are you sure you want to delete ' +
        (confirmTarget?.name || '') +
        '? This action cannot be undone.'
      "
      type="danger"
      @confirm="executeDelete"
      @cancel="confirmVisible = false"
    />
  </div>
</template>

<script>
import axios from "axios";
import store from "@/store";
import ModalPanel from "@/components/ModalPanel.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

const API_BASE = "/api/v1/roles";

export default {
  name: "RolesPage",
  components: { ModalPanel, ConfirmDialog },
  data() {
    return {
      languages: [
        { key: "arabic", label: "Arabic", fieldPrefix: "arabic" },
        { key: "english", label: "English", fieldPrefix: "english" },
        { key: "spanish", label: "Spanish", fieldPrefix: "spanish" },
        { key: "french", label: "French", fieldPrefix: "French" },
        { key: "chinese", label: "Chinese", fieldPrefix: "Chinese" },
      ],
      activeLang: "english",
      roles: [],
      searchQ: "",
      loading: false,
      modalVisible: false,
      editingId: null,
      formLang: "english",
      form: {
        imageUrl: "",
        arabic_name: "",
        english_name: "",
        spanish_name: "",
        French_name: "",
        Chinese_name: "",
        arabic_Description: "",
        english_Description: "",
        spanish_Description: "",
        French_Description: "",
        Chinese_Description: "",
      },
      confirmVisible: false,
      confirmTarget: null,
      uploading: false,
      imagePreview: null,
      imagesEndpoint: "/api/v2/images/role-image",
    };
  },
  computed: {
    activeLangLabel() {
      const found = this.languages.find((l) => l.key === this.activeLang);
      return found ? found.label : "English";
    },
    filteredRoles() {
      if (!this.searchQ.trim()) return this.roles;
      const q = this.searchQ.toLowerCase();
      return this.roles.filter(
        (r) =>
          (r.name && r.name.toLowerCase().includes(q)) ||
          (r.description && r.description.toLowerCase().includes(q))
      );
    },
  },
  mounted() {
    this.fetchRoles();
  },
  methods: {
    shortId(id) {
      return id ? id.toString().slice(-5) : "???";
    },
    async fetchRoles() {
      this.loading = true;
      try {
        const res = await axios.get(API_BASE + "/language/" + this.activeLang);
        this.roles = res.data.data || [];
      } catch {
        this.roles = [];
      } finally {
        this.loading = false;
      }
    },
    switchLanguage(lang) {
      this.activeLang = lang;
      this.fetchRoles();
    },
    openCreateModal() {
      this.editingId = null;
      this.formLang = "english";
      this.imagePreview = null;
      this.form = {
        imageUrl: "",
        arabic_name: "",
        english_name: "",
        spanish_name: "",
        French_name: "",
        Chinese_name: "",
        arabic_Description: "",
        english_Description: "",
        spanish_Description: "",
        French_Description: "",
        Chinese_Description: "",
      };
      this.modalVisible = true;
    },
    async openEditModal(role) {
      this.editingId = role.id;
      this.formLang = "english";
      this.imagePreview = null;
      try {
        const res = await axios.get(API_BASE + "/" + role.id);
        const data = res.data.data || {};
        this.form = {
          imageUrl: data.imageUrl || "",
          arabic_name: data.arabic_name || "",
          english_name: data.english_name || "",
          spanish_name: data.spanish_name || "",
          French_name: data.French_name || "",
          Chinese_name: data.Chinese_name || "",
          arabic_Description: data.arabic_Description || "",
          english_Description: data.english_Description || "",
          spanish_Description: data.spanish_Description || "",
          French_Description: data.French_Description || "",
          Chinese_Description: data.Chinese_Description || "",
        };
        this.modalVisible = true;
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to load role data.",
        });
      }
    },
    closeModal() {
      this.modalVisible = false;
      this.editingId = null;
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
          this.form.imageUrl = url;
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
      this.form.imageUrl = "";
      this.imagePreview = null;
    },
    async createRole() {
      try {
        await axios.post(API_BASE, this.form);
        store.showToast({
          type: "success",
          title: "Role Created",
          message: "Role has been added successfully.",
        });
        this.closeModal();
        this.fetchRoles();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to create role.",
        });
      }
    },
    async updateRole() {
      if (!this.editingId) return;
      try {
        await axios.put(API_BASE + "/" + this.editingId, this.form);
        store.showToast({
          type: "success",
          title: "Role Updated",
          message: "Role has been updated successfully.",
        });
        this.closeModal();
        this.fetchRoles();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to update role.",
        });
      }
    },
    confirmDelete(role) {
      this.confirmTarget = role;
      this.confirmVisible = true;
    },
    async executeDelete() {
      this.confirmVisible = false;
      if (!this.confirmTarget) return;
      const target = this.confirmTarget;
      this.confirmTarget = null;
      try {
        await axios.delete(API_BASE + "/" + target.id);
        store.showToast({
          type: "success",
          title: "Role Deleted",
          message: '"' + (target.name || "Role") + '" has been deleted.',
        });
        if (this.editingId === target.id) {
          this.editingId = null;
        }
        this.fetchRoles();
      } catch {
        store.showToast({
          type: "error",
          title: "Error",
          message: "Failed to delete role.",
        });
      }
    },
  },
};
</script>

<style scoped>
.roles-page {
  max-width: 960px;
}
.lang-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.lang-tab {
  padding: 8px 18px;
  border-radius: var(--r-md);
  border: 1.5px solid var(--border);
  background: var(--bg);
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: var(--font-body);
}
.lang-tab:hover {
  border-color: var(--brand);
  color: var(--brand);
}
.lang-tab.active {
  background: var(--brand);
  color: white;
  border-color: var(--brand);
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
.role-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.role-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--brand), var(--brand-light));
  flex-shrink: 0;
}
.role-name {
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-primary);
}
.desc-text {
  font-size: 0.82rem;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.table-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}
.editing-row {
  background: var(--brand-pale) !important;
}
.loading-rows {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.loading-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
.modal-form {
  display: flex;
  flex-direction: column;
  gap: 0;
}
.form-lang-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  border-bottom: 1.5px solid var(--border);
  padding-bottom: 12px;
}
.form-lang-tab {
  padding: 6px 14px;
  border-radius: var(--r-sm);
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: var(--font-body);
}
.form-lang-tab:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}
.form-lang-tab.active {
  color: var(--brand);
  background: var(--brand-pale);
}
.form-lang-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 14px;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.lang-badge {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--brand);
  background: var(--brand-pale);
  padding: 1px 8px;
  border-radius: 99px;
  margin-left: 6px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}
.field-textarea {
  resize: vertical;
  min-height: 60px;
  font-family: var(--font-body);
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
</style>
