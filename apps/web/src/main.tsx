import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { Portal } from "./Portal";
import { Admin } from "./Admin";
import { Convite } from "./Convite";
import { Legal, ROTAS_LEGAIS } from "./Legal";
import "./tokens.css";
import "./app.css";

createRoot(document.getElementById("root")!).render(<StrictMode>{ROTAS_LEGAIS[location.pathname.replace(/\/+$/, "")] ? <Legal pagina={ROTAS_LEGAIS[location.pathname.replace(/\/+$/, "")]!} /> : location.pathname.startsWith("/portal") ? <Portal /> : location.pathname.startsWith("/admin") ? <Admin /> : location.pathname.startsWith("/convite") ? <Convite /> : <App />}</StrictMode>);
