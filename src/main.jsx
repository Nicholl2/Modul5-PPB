// src/main.jsx
import { StrictMode, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import SplashScreen from "./pages/SplashScreen";
import HomePage from "./pages/HomePage";
import MakananPage from "./pages/MakananPage";
import MinumanPage from "./pages/MinumanPage";
import ProfilePage from "./pages/ProfilePage";
import CreateRecipePage from "./pages/CreateRecipePage";
import EditRecipePage from "./pages/EditRecipePage";
import RecipeDetail from "./components/recipe/RecipeDetail";
import DesktopNavbar from "./components/navbar/DesktopNavbar";
import MobileNavbar from "./components/navbar/MobileNavbar";
import "./index.css";
import PWABadge from "./PWABadge";

function AppRoot() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentPage, setCurrentPage] = useState("home");
  const [mode, setMode] = useState("list"); // 'list', 'detail', 'create', 'edit'
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("makanan");
  const [editingRecipeId, setEditingRecipeId] = useState(null);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  // On mount, check for deep-link params (recipe & category) so opening a link
  // like `/?recipe=<id>&category=makanan` will take user directly to detail.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const recipeParam = params.get("recipe");
      const categoryParam = params.get("category");
      if (recipeParam) {
        // Skip splash and go directly to detail
        setShowSplash(false);
        setSelectedRecipeId(recipeParam);
        setSelectedCategory(categoryParam || "makanan");
        setMode("detail");
      }
    } catch (err) {
      // ignore
    }
  }, []);

  const handleNavigation = (page) => {
    setCurrentPage(page);
    setMode("list");
    setSelectedRecipeId(null);
    setEditingRecipeId(null);
  };

  const handleCreateRecipe = () => {
    setMode("create");
  };

  const handleRecipeClick = (recipeId, category) => {
    setSelectedRecipeId(recipeId);
    setSelectedCategory(category || currentPage);
    setMode("detail");
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("recipe", recipeId);
      if (category) url.searchParams.set("category", category);
      window.history.replaceState({}, "", url);
    } catch (err) {
      // ignore
    }
  };

  const handleEditRecipe = (recipeId) => {
    console.log("🔧 Edit button clicked! Recipe ID:", recipeId);
    setEditingRecipeId(recipeId);
    setMode("edit");
    console.log("✅ Mode changed to: edit");
  };

  const handleBack = () => {
    setMode("list");
    setSelectedRecipeId(null);
    setEditingRecipeId(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("recipe");
      url.searchParams.delete("category");
      window.history.replaceState({}, "", url);
    } catch (err) {
      // ignore
    }
  };

  const handleCreateSuccess = (newRecipe) => {
    alert("Resep berhasil dibuat!");
    setMode("list");
    // Optionally navigate to the new recipe's category
    if (newRecipe && newRecipe.category) {
      setCurrentPage(newRecipe.category);
    }
  };

  const handleEditSuccess = (updatedRecipe) => {
    alert("Resep berhasil diperbarui!");
    setMode("list");
  };

  const renderCurrentPage = () => {
    // Show Create Recipe Page
    if (mode === "create") {
      return (
        <CreateRecipePage onBack={handleBack} onSuccess={handleCreateSuccess} />
      );
    }

    // Show Edit Recipe Page
    if (mode === "edit") {
      return (
        <EditRecipePage
          recipeId={editingRecipeId}
          onBack={handleBack}
          onSuccess={handleEditSuccess}
        />
      );
    }

    // Show Recipe Detail
    if (mode === "detail") {
      return (
        <RecipeDetail
          recipeId={selectedRecipeId}
          category={selectedCategory}
          onBack={handleBack}
          onEdit={handleEditRecipe}
        />
      );
    }

    // Show List Pages
    switch (currentPage) {
      case "home":
        return (
          <HomePage
            onRecipeClick={handleRecipeClick}
            onNavigate={handleNavigation}
          />
        );
      case "makanan":
        return <MakananPage onRecipeClick={handleRecipeClick} />;
      case "minuman":
        return <MinumanPage onRecipeClick={handleRecipeClick} />;
      case "profile":
        return <ProfilePage onRecipeClick={handleRecipeClick} />;
      default:
        return (
          <HomePage
            onRecipeClick={handleRecipeClick}
            onNavigate={handleNavigation}
          />
        );
    }
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Only show navbar in list mode */}
      {mode === "list" && (
        <>
          <DesktopNavbar
            currentPage={currentPage}
            onNavigate={handleNavigation}
            onCreateRecipe={handleCreateRecipe}
          />
          <MobileNavbar
            currentPage={currentPage}
            onNavigate={handleNavigation}
            onCreateRecipe={handleCreateRecipe}
          />
        </>
      )}

      {/* Main Content */}
      <main className="min-h-screen">{renderCurrentPage()}</main>

      <PWABadge />
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppRoot />
  </StrictMode>
);
