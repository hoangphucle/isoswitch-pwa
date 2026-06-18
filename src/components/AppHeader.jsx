import React from "react";
import evnLogo from "../assets/evn-logo.png";
import { isAdmin } from "../lib/auth";
import {
  accountMenu,
  accountMenuItem,
  accountMenuItemDanger,
} from "../styles/appStyles";

export default function AppHeader({
  user,
  isOnline,
  devicesFromCache,
  devicesLastSyncedAt,
  devicesCacheWarning,
  devicesSyncing,
  showAccountMenu,
  onToggleAccountMenu,
  onLoginClick,
  onChangePassword,
  onLogout,
}) {
  const syncTime = devicesLastSyncedAt
    ? new Date(devicesLastSyncedAt).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
    : "";

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <img src={evnLogo} alt="EVNGENCO1" className="app-header__logo" />
        <div className="app-header__titles">
          <div className="app-header__subtitle">CÔNG TY NHIỆT ĐIỆN DUYÊN HẢI</div>
          <div className="app-header__mini">
            Electrical Isolation & Device Lookup Platform
          </div>
        </div>
      </div>

      <div className="app-header__toolbar">
        <div className="app-header__account">
          {!user ? (
            <button
              type="button"
              className="app-header__btn app-header__btn--login"
              onClick={onLoginClick}
            >
              🔐 Đăng nhập
            </button>
          ) : (
            <div className="app-header__account-wrap">
              <button
                type="button"
                className="app-header__btn app-header__btn--user"
                onClick={onToggleAccountMenu}
              >
                <span className="app-header__user-label">
                  <span aria-hidden="true">👤</span>
                  <span className="app-header__username">{user.username}</span>
                  {isAdmin(user) && (
                    <span className="app-header__admin-badge">ADMIN</span>
                  )}
                </span>
                <span className="app-header__caret" aria-hidden="true">
                  ▾
                </span>
              </button>

              {showAccountMenu && (
                <div style={accountMenu}>
                  <button
                    type="button"
                    style={accountMenuItem}
                    onClick={onChangePassword}
                  >
                    Đổi mật khẩu
                  </button>
                  <button
                    type="button"
                    style={accountMenuItemDanger}
                    onClick={onLogout}
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div
          className={`status-pill ${isOnline ? "status-pill--online" : "status-pill--offline"}`}
          role="status"
        >
          <span
            className={`status-pill__dot ${isOnline ? "status-pill__dot--online" : "status-pill__dot--offline"}`}
          />
          <span className="status-pill__text">
            {devicesSyncing ? "SYNC" : isOnline ? "ONLINE" : "OFFLINE"}
            {devicesFromCache ? " • CACHE" : ""}
            {devicesCacheWarning ? " CŨ" : ""}
            {syncTime ? ` • ${syncTime}` : ""}
          </span>
        </div>
      </div>
    </header>
  );
}
