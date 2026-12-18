"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  ChevronRight,
  Clapperboard,
  Laptop,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  Star,
  X,
} from "lucide-react";
import axios from "axios";
import "./admindash.scss";
import Dashboard from "./Dashboard";
import DeviceInfo from "./currentDeviceacces/CurrentDevice";
import ProductAdmin from "./product/ProductAdmin";
import Notification from "@/component/admin/notification/Notification";
import VideoManager from "./VideoManager";
import ReviewManager from "./ReviewManager";
import BlogSection from "./blogComponent/Blogsection";
import QueryManager from "./QueryManager";
import "./admin-theme.scss";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { id: "dashboard", label: "Overview", icon: LayoutDashboard },
      { id: "products", label: "Products", icon: Package },
    ],
  },
  {
    label: "Content",
    items: [
      { id: "video", label: "Videos", icon: Clapperboard },
      { id: "review", label: "Reviews", icon: Star },
      { id: "Blog", label: "Blog", icon: BookOpen },
    ],
  },
  {
    label: "Communication",
    items: [
      { id: "notification", label: "Notifications", icon: Bell },
      { id: "queries", label: "Website queries", icon: MessageSquareText },
      { id: "device", label: "Access devices", icon: Laptop },
    ],
  },
];

const VIEW_META = {
  dashboard: { title: "Overview", subtitle: "Monitor activity and website performance." },
  products: { title: "Products", subtitle: "Manage the complete product catalogue." },
  notification: { title: "Notifications", subtitle: "Stay on top of important admin updates." },
  queries: { title: "Website queries", subtitle: "Review and respond to visitor enquiries." },
  device: { title: "Access devices", subtitle: "Review devices connected to your admin account." },
  video: { title: "Videos", subtitle: "Manage website video sources and previews." },
  review: { title: "Reviews", subtitle: "Create and maintain customer testimonials." },
  Blog: { title: "Blog", subtitle: "Publish and organise website articles." },
};

const INITIAL_PRODUCTS = [
  { id: "p1", name: "Cast-iron skillet", price: 34, stock: 86, threshold: 20 },
  { id: "p2", name: "Canvas work apron", price: 42, stock: 14, threshold: 20 },
];

function stockStatus(product) {
  if (product.stock <= 0) return "out";
  if (product.stock <= product.threshold) return "low";
  return "ok";
}

function money(value) {
  return Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function AdminDashboard() {
  const router = useRouter();
  const [view, setView] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectView = (nextView) => {
    setView(nextView);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await axios.post("/api/admin/logout");
      router.push("/");
    } catch {
      alert("Unable to log out. Please try again.");
    }
  };

  const meta = VIEW_META[view];

  const renderView = () => {
    if (view === "dashboard") {
      return (
        <Dashboard
          products={INITIAL_PRODUCTS}
          stockStatus={stockStatus}
          money={money}
        />
      );
    }
    if (view === "products") return <ProductAdmin compact />;
    if (view === "notification") return <Notification />;
    if (view === "queries") return <QueryManager />;
    if (view === "device") return <DeviceInfo />;
    if (view === "video") return <VideoManager />;
    if (view === "review") return <ReviewManager />;
    if (view === "Blog") return <BlogSection />;
    return null;
  };

  const navigation = (
    <>
      <div className="ad-brand">
        <div className="ad-brand-mark">M</div>
        <div>
          <strong>Moonlight</strong>
          <span>Admin workspace</span>
        </div>
      </div>
      <nav className="ad-nav" aria-label="Admin navigation">
        {NAV_GROUPS.map((group) => (
          <div className="ad-nav-group" key={group.label}>
            <span className="ad-nav-label">{group.label}</span>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  type="button"
                  className={`ad-nav-item ${view === item.id ? "active" : ""}`}
                  onClick={() => selectView(item.id)}
                  key={item.id}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{item.label}</span>
                  {view === item.id && <ChevronRight size={15} />}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <button type="button" className="ad-logout" onClick={handleLogout}>
        <LogOut size={17} />
        <span>Log out</span>
      </button>
    </>
  );

  return (
    <div className="ad-root">
      <aside className="ad-sidebar">{navigation}</aside>

      <div className="ad-main">
        <header className="ad-topbar">
          <button
            type="button"
            className="ad-mobile-menu"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <div className="ad-page-heading">
            <span>Administration</span>
            <h1>{meta.title}</h1>
            <p>{meta.subtitle}</p>
          </div>
          <div className="ad-account">
            <div className="ad-account-copy">
              <strong>Administrator</strong>
              <span>Moonlight Machinery</span>
            </div>
            <div className="ad-avatar">AD</div>
          </div>
        </header>

        <main className="ad-content">{renderView()}</main>
      </div>

      {mobileMenuOpen && (
        <div className="ad-mobile-overlay" onClick={() => setMobileMenuOpen(false)}>
          <aside
            className="ad-mobile-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="ad-mobile-close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
            >
              <X size={20} />
            </button>
            {navigation}
          </aside>
        </div>
      )}
    </div>
  );
}
