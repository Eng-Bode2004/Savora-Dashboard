import { createRouter, createWebHashHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import AvailabilityPage from "@/views/AvailabilityPage.vue";
import CategoriesPage from "@/views/CategoriesPage.vue";
import SubcategoriesPage from "@/views/SubcategoriesPage.vue";
import UserActiavtionCenter from "@/views/UserActiavtionCenter.vue";
import UsersPage from "@/views/UsersPage.vue";
import AnalyticsPage from "@/views/AnalyticsPage.vue";
import ReportsPage from "@/views/ReportsPage.vue";
import MembershipPlans from "@/views/MembershipPlans.vue"; // ← NEW
import RolesPage from "@/views/RolesPage.vue";
import InventoryPage from "@/views/InventoryPage.vue";
import DishAvailabilityPage from "@/views/DishAvailabilityPage.vue";
import PaymentProvider from "@/views/PaymentProvider.vue";
import PaymentVerification from "@/views/PaymentVerification.vue";

const routes = [
  {
    path: "/",
    name: "home",
    component: HomeView,
  },
  {
    path: "/availability",
    name: "availability",
    component: AvailabilityPage,
  },
  {
    path: "/Categories",
    name: "Categories",
    component: CategoriesPage,
  },
  {
    path: "/Subcategories",
    name: "Subcategories",
    component: SubcategoriesPage,
  },
  {
    path: "/Activate",
    name: "Activate",
    component: UserActiavtionCenter,
  },
  {
    path: "/users",
    name: "Users",
    component: UsersPage,
  },
  {
    path: "/analytics",
    name: "Analytics",
    component: AnalyticsPage,
  },
  {
    path: "/reports",
    name: "Reports",
    component: ReportsPage,
  },
  // ─── NEW ───────────────────────────────────────────────────────────
  {
    path: "/membership-plans",
    name: "MembershipPlans",
    component: MembershipPlans,
  },
  {
    path: "/payment-verification",
    name: "PaymentVerification",
    component: PaymentVerification,
  },
  {
    path: "/earnings-settlement",
    name: "EarningsSettlement",
    component: () => import("@/views/EarningsSettlement.vue"),
  },
  // ──────────────────────────────────────────────────────────────────
  {
    path: "/roles",
    name: "Roles",
    component: RolesPage,
  },
  {
    path: "/inventory",
    name: "Inventory",
    component: InventoryPage,
  },
  {
    path: "/dish-availability",
    name: "DishAvailability",
    component: DishAvailabilityPage,
  },
  {
    path: "/payment-provider",
    name: "PaymentProvider",
    component: PaymentProvider,
  },
  {
    path: "/about",
    name: "about",
    component: () =>
      import(/* webpackChunkName: "about" */ "../views/AboutView.vue"),
  },
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
