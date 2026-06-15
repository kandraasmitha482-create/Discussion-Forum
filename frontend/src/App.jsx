import { NavLink, Route, Routes } from "react-router-dom";
import { Activity, Home, LayoutDashboard, LogIn, MessageSquarePlus, Search, Shield, Tags } from "lucide-react";
import { useEffect, useState } from "react";
import HomePage from "./pages/HomePage.jsx";
import CategoriesPage from "./pages/CategoriesPage.jsx";
import PostDetailsPage from "./pages/PostDetailsPage.jsx";
import CreatePostPage from "./pages/CreatePostPage.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import LogsPage from "./pages/LogsPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import AdminPortalPage from "./pages/AdminPortalPage.jsx";
import UserPortalPage from "./pages/UserPortalPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import { authenticatedUser } from "./api/client.js";
import ToastContainer from "./components/Toast.jsx";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/categories", label: "Categories", icon: Tags },
  { to: "/create", label: "New Post", icon: MessageSquarePlus },
  { to: "/search", label: "Search", icon: Search },
  { to: "/logs", label: "Logs", icon: Activity },
];

export default function App() {
  const [user, setUser] = useState(authenticatedUser());

  useEffect(() => {
    const refresh = () => setUser(authenticatedUser());
    window.addEventListener("auth-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("auth-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const portalItem = user?.role === "ADMIN"
    ? { to: "/admin", label: "Admin", icon: Shield }
    : { to: "/portal", label: "My Portal", icon: LayoutDashboard };

  const visibleNav = user
    ? [...navItems, portalItem]
    : [...navItems, { to: "/auth", label: "Sign In", icon: LogIn }];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">UniForum</div>
        <nav>
          {visibleNav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => isActive ? "active" : ""}>
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/posts/:id" element={<PostDetailsPage />} />
          <Route path="/create" element={<CreatePostPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/logs" element={<LogsPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/portal" element={<UserPortalPage />} />
          <Route path="/admin" element={<AdminPortalPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <ToastContainer />
    </div>
  );
}
