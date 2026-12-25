
import React from "react";
import ReactDOM from "react-dom/client";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import App from "./App.jsx";
import "./index.css";

const theme = createTheme({
  palette: {
    primary: { main: "#176B45" },
    secondary: { main: "#F4A62A" },
    background: { default: "#F7F9F7", paper: "#FFFFFF" },
  },
  typography: {
    fontFamily: "Arial, sans-serif",
    h5: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
