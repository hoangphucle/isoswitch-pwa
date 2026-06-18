import React from "react";
import { motion } from "framer-motion";
import {
  createRipple,
  iosButtonPress,
  iosButtonRelease,
} from "../utils/ripple";
import { sectionTitle, sectionSub, layerVariants } from "../styles/appStyles";

export default function ModeScreen({ onSelectDevice, onSelectCI }) {
  return (
    <motion.div
      key="mode"
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={layerVariants}
      transition={{ duration: 0.28 }}
    >
      <div style={sectionTitle}>Tra cứu thông tin phụ tải</div>
      <div style={sectionSub}>
        Vận hành • Bảo trì • Xử lý sự cố • Kiểm soát cô lập
      </div>

      <div className="mode-grid" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="mode-btn"
          aria-label="Tra cứu nguồn thiết bị"
          onClick={(e) => {
            createRipple(e);
            onSelectDevice();
          }}
          onMouseDown={iosButtonPress}
          onMouseUp={iosButtonRelease}
          onMouseLeave={iosButtonRelease}
        >
          <div className="mode-btn__inner">
            <img
              src="/icons/device.svg"
              alt=""
              className="mode-btn__icon big"
            />
            <div className="mode-btn__label big-text">Tra cứu nguồn thiết bị</div>
          </div>
        </button>

        <button
          type="button"
          className="mode-btn"
          aria-label="Tra cứu nguồn CI"
          onClick={(e) => {
            createRipple(e);
            onSelectCI();
          }}
          onMouseDown={iosButtonPress}
          onMouseUp={iosButtonRelease}
          onMouseLeave={iosButtonRelease}
        >
          <div className="mode-btn__inner">
            <img src="/icons/ci.svg" alt="" className="mode-btn__icon big" />
            <div className="mode-btn__label big-text">Tra cứu nguồn CI</div>
          </div>
        </button>
      </div>
    </motion.div>
  );
}
