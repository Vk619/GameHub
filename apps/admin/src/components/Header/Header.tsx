import "./Header.css";

function Header() {
  return (
    <header className="header">
      <div>
        <h1>Dashboard</h1>
      </div>

      <div className="header-right">
        <button className="notification-btn">🔔</button>

        <div className="profile">
          <div className="avatar">A</div>
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}

export default Header;