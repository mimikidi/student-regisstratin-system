import "../styles/Dashboard.css";

function Sidebar({ items = [], activeItem, onSelect }) {
  return (
    <aside className="dashboard-sidebar">
      <nav className="sidebar-nav">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;

          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar-item ${isActive ? "active" : ""}`}
              onClick={() => onSelect?.(item.id)}
            >
              {Icon && <Icon size={18} />}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
