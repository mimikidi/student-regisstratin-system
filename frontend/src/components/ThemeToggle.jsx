 
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
    >
      {theme === "light" ? (
        <>
          <Moon size={18} />
          Dark Mode
        </>
      ) : (
        <>
          <Sun size={18} />
          Light Mode
        </>
      )}
    </button>
  );
}

export default ThemeToggle;
