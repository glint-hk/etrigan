import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { removeOldServiceWorkers } from "./script";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  // <React.StrictMode>
  <GoogleOAuthProvider clientId="96195694864-btrvbodmdkivjsv9jmfg4kl4m0lsp5dl.apps.googleusercontent.com">
    <App />
    <ToastContainer 
      position="bottom-center"
      autoClose={10000}
      hideProgressBar={false}
      newestOnTop={false}
      rtl={false}
      pauseOnFocusLoss 
      draggable 
      pauseOnHover 
    />
  </GoogleOAuthProvider>
);
// </React.StrictMode>);

removeOldServiceWorkers();
