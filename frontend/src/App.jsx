import React from "react";
import { useStore } from "./store.jsx";
import Nav from "./components/Nav.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./views/Home.jsx";
import Overview from "./views/Overview.jsx";
import Pricing from "./views/Pricing.jsx";
import Contact from "./views/Contact.jsx";
import Login from "./views/Login.jsx";
import Signup from "./views/Signup.jsx";
import Book from "./views/Book.jsx";
import Admin from "./views/Admin.jsx";

export default function App() {
  const { page } = useStore();
  return (
    <>
      <Nav />
      <main id="app">
        <Home active={page === "home"} />
        <Overview active={page === "overview"} />
        <Pricing active={page === "pricing"} />
        <Contact active={page === "contact"} />
        <Login active={page === "login"} />
        <Signup active={page === "signup"} />
        <Book active={page === "book"} />
        <Admin active={page === "admin"} />
      </main>
      <Footer />
    </>
  );
}
