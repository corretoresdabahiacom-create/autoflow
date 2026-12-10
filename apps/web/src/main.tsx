import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { Portal } from "./Portal";
import { Admin } from "./Admin";
import { Convite } from "./Convite";
import "./tokens.css";
import "./app.css";

createRoot(document.getElementById("root")!).render(<StrictMode>{location.pathname.startsWith("/portal") ? <Portal /> : location.pathname.startsWith("/admin") ? <Admin /> : location.pathname.startsWith("/convite") ? <Convite /> : <App />}</StrictMode>);
