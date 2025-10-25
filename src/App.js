import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AuthPage from "./pages/authpage";  // ✅ Must match exact filename and default export
import Home from "./pages/home";          // ✅ Same here
import DarkModeToggle from "./components/darkmodetoggle"; // ✅ Correct path + default export

function App() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Router>
        <DarkModeToggle />
        <Routes>
          <Route path="/" element={<AuthPage />} />
          <Route path="/home" element={<Home />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
