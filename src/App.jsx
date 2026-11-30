import React, { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import "./components/Button.css";
import { insertDevice } from "./services/deviceActions";
import { buildDeviceInsertPayload } from "./lib/devicePayload";
import AppHeader from "./components/AppHeader";
import ModeScreen from "./components/ModeScreen";
import DeviceSearchScreen from "./components/DeviceSearchScreen";
import CISearchScreen from "./components/CISearchScreen";
import LoginModal from "./components/LoginModal";
import ChangePasswordModal from "./components/ChangePasswordModal";
import AddDeviceModal from "./components/AddDeviceModal";
import SuccessPopup from "./components/SuccessPopup";
import { useAuth } from "./hooks/useAuth";
import { useDevices } from "./hooks/useDevices";
import { useCI } from "./hooks/useCI";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import { useViewportHeight } from "./hooks/useViewportHeight";
import { useSearchController } from "./hooks/useSearchController";
import { useNormalizedCatalog } from "./hooks/useNormalizedCatalog";
import { normalizeDevice } from "./utils/normalize";
import {
  appShellStyle,
  mainContentStyle,
  footerStyle,
} from "./styles/appStyles";

export default function App({ onPwaUpdateReady, onApplyPwaUpdate }) {
  const [layer, setLayer] = useState("mode");
  const [showAddModal, setShowAddModal] = useState(false);
  const [successPopup, setSuccessPopup] = useState("");
  const [pwaUpdateAvailable, setPwaUpdateAvailable] = useState(false);
  const [pwaUpdating, setPwaUpdating] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  const { user, login, logout, changePassword } = useAuth();
  const {
    devices,
    setDevices,
    devicesFromCache,
    devicesError,
    devicesLimitWarning,
    devicesLastSyncedAt,
    devicesCacheWarning,
    devicesCacheOldWarning,
    devicesSyncing,
  } = useDevices();
  const { ciData, ciMap, loading: ciLoading } = useCI();
  const catalog = useNormalizedCatalog();
  const isOnline = useOnlineStatus();
  const {
    results,
    highlight,
    selectedDevice,
    searchMode,
    setSelectedDevice,
    resetSearch,
    handleSearch,
  } = useSearchController({ devices, ciData, ciMap, catalog });

  useViewportHeight();

  useEffect(() => {
    onPwaUpdateReady?.(() => setPwaUpdateAvailable(true));
  }, [onPwaUpdateReady]);

  const goToMode = () => {
    setLayer("mode");
    resetSearch();
  };

  const handleAddDevice = () => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    setShowAddModal(true);
  };

  const handleSaveDevice = async (form) => {
    const devicePayload = buildDeviceInsertPayload(form, user?.username);
    const result = await insertDevice(devicePayload);

    if (!result.ok) {
      alert(result.error || "Thiết bị đã tồn tại");
      return false;
    }

    setDevices((prev) => [
      ...prev,
      normalizeDevice(result.device || devicePayload),
    ]);
    setSuccessPopup("✅ Đã thêm thiết bị");
    setTimeout(() => setSuccessPopup(""), 1800);
    return true;
  };

  const handleApplyPwaUpdate = () => {
    setPwaUpdating(true);
    onApplyPwaUpdate?.();
  };

  return (
    <div style={appShellStyle}>
      {pwaUpdateAvailable && (
        <div className="pwa-update-banner" role="status" aria-live="polite">
          <div className="pwa-update-banner__text">
            <strong>🆕 Có phiên bản mới của ISO FIND</strong>
          </div>
          <button
            className="pwa-update-banner__button"
            type="button"
            onClick={handleApplyPwaUpdate}
            disabled={pwaUpdating}
          >
            {pwaUpdating ? "Đang cập nhật..." : "Cập nhật ngay"}
          </button>
        </div>
      )}

      <AppHeader
        user={user}
        isOnline={isOnline}
        devicesFromCache={devicesFromCache}
        devicesLastSyncedAt={devicesLastSyncedAt}
        devicesCacheWarning={devicesCacheWarning}
        devicesSyncing={devicesSyncing}
        showAccountMenu={showAccountMenu}
        onToggleAccountMenu={() => setShowAccountMenu(!showAccountMenu)}
        onLoginClick={() => setShowLoginModal(true)}
        onChangePassword={() => {
          setShowAccountMenu(false);
          setShowChangePasswordModal(true);
        }}
        onLogout={() => {
          logout();
          setShowAccountMenu(false);
        }}
      />

      <div style={mainContentStyle}>
        <AnimatePresence mode="wait">
          {layer === "mode" && (
            <ModeScreen
              onSelectDevice={() => {
                setLayer("searchDevice");
                resetSearch();
              }}
              onSelectCI={() => {
                setLayer("searchCI");
                resetSearch();
              }}
            />
          )}

          {layer === "searchDevice" && (
            <DeviceSearchScreen
              results={results}
              highlight={highlight}
              searchMode={searchMode}
              user={user}
              devicesCount={devices.length}
              devicesError={devicesError}
              devicesLimitWarning={devicesLimitWarning}
              catalogResultActive={results.some((result) => Boolean(result._catalogType))}
              devicesLastSyncedAt={devicesLastSyncedAt}
              devicesCacheWarning={devicesCacheWarning}
              devicesCacheOldWarning={devicesCacheOldWarning}
              devicesFromCache={devicesFromCache}
              catalog={catalog}
              canAddDevice={!!user}
              onBack={goToMode}
              onSearch={handleSearch}
              onAddDevice={handleAddDevice}
              onRequireLogin={() => setShowLoginModal(true)}
            />
          )}

          {layer === "searchCI" && (
            <CISearchScreen
              loading={ciLoading}
              results={results}
              highlight={highlight}
              selectedDevice={selectedDevice}
              onBack={goToMode}
              onSearch={handleSearch}
              onSelectDevice={setSelectedDevice}
              onBackToList={() => setSelectedDevice(null)}
            />
          )}
        </AnimatePresence>
      </div>

      <footer style={footerStyle}>
        Designed By PhucLH PX VH2 2026
        <br />
        Công ty Nhiệt điện Duyên Hải
      </footer>

      <LoginModal
        open={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={login}
      />

      <ChangePasswordModal
        open={showChangePasswordModal}
        onClose={(changed) => {
          setShowChangePasswordModal(false);
          if (changed) {
            setSuccessPopup("✅ Đã đổi mật khẩu");
            setTimeout(() => setSuccessPopup(""), 1800);
          }
        }}
        onSubmit={changePassword}
      />

      <AddDeviceModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        devices={devices}
        username={user?.username}
        onSaved={handleSaveDevice}
      />

      <SuccessPopup message={successPopup} />
    </div>
  );
}
