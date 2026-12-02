import React, {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import { PAGES, GATED } from "./lib.js";

const Store = createContext(null);
export function useStore() {
  return useContext(Store);
}

/* demo-only accounts (used when no endpoint is connected) */
const DEMO_USERS = [
  { name: "Admin", email: "admin@aniketfarm.demo", phone: "", pass: "demo1234", role: "admin" },
  { name: "Guest", email: "guest@aniketfarm.demo", phone: "", pass: "demo1234", role: "client" },
];

function currentHashPage() {
  var h = (window.location.hash || "#home").replace("#", "");
  return PAGES.indexOf(h) >= 0 ? h : "home";
}

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState(currentHashPage());
  const [menuOpen, setMenuOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  // demo accounts live for the session only (matches the original in-memory array)
  const usersRef = useRef(DEMO_USERS.map((u) => ({ ...u })));
  const pendingAfterLogin = useRef(null);

  // selected booking package ("Name|rate"); Overnight is the default selection
  const [pkg, setPkg] = useState("Overnight Stay|12000");

  // rows added during this session (prepended above the seed rows, like the original)
  const [addedBookings, setAddedBookings] = useState([]);
  const [addedEnquiries, setAddedEnquiries] = useState([]);
  const addBooking = useCallback((row) => setAddedBookings((xs) => [row, ...xs]), []);
  const addEnquiry = useCallback((row) => setAddedEnquiries((xs) => [row, ...xs]), []);

  // keep page in sync with the hash
  useEffect(() => {
    function onHash() {
      setPage(currentHashPage());
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // routing + gating (mirrors render() in the original)
  useEffect(() => {
    var need = GATED[page];
    if (need) {
      if (!user) {
        window.location.hash = "login";
        return;
      }
      if (need === "admin" && user.role !== "admin") {
        window.location.hash = "home";
        return;
      }
    }
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [page, user]);

  // nav .solid on scroll or when not on home
  useEffect(() => {
    function onScroll() {
      setSolid(window.scrollY > 40 || currentHashPage() !== "home");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [page]);

  function afterAuth(u) {
    var next = { name: u.name, email: u.email, role: u.role || "client" };
    setUser(next);
    pendingAfterLogin.current = null;
    // Admins always land on the dashboard; everyone else on the homepage.
    window.location.hash = next.role === "admin" ? "admin" : "home";
  }

  function logout() {
    setUser(null);
    window.location.hash = "home";
  }

  const value = {
    user,
    setUser,
    afterAuth,
    logout,
    page,
    menuOpen,
    setMenuOpen,
    solid,
    usersRef,
    pkg,
    setPkg,
    addedBookings,
    addedEnquiries,
    addBooking,
    addEnquiry,
  };
  return <Store.Provider value={value}>{children}</Store.Provider>;
}


