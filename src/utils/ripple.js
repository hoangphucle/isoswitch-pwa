export const iosButtonPress = (e) => {
  e.currentTarget.style.transform = "scale(0.98)";
  e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,0.35)";
};

export const iosButtonRelease = (e) => {
  e.currentTarget.style.transform = "scale(1)";
  e.currentTarget.style.boxShadow = "";
};

export const createRipple = (e) => {
  const button = e.currentTarget;
  const circle = document.createElement("span");
  circle.className = "ripple";
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  circle.style.width = circle.style.height = `${size}px`;
  circle.style.left = `${e.clientX - rect.left - size / 2}px`;
  circle.style.top = `${e.clientY - rect.top - size / 2}px`;
  button.appendChild(circle);
  setTimeout(() => circle.remove(), 600);
};
