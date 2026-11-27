import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles/tokens.css";
import "./styles/global.css";
import { initializeSoferAppCheck } from "./lib/firebase/config";

initializeSoferAppCheck();

const root = document.getElementById("root");
if (!root) {
  throw new Error("sofer: #root element missing in index.html");
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
