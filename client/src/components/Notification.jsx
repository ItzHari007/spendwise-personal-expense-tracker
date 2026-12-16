function Notification({ type = "success", message, onClose }) {
  if (!message) return null;

  return (
    <div className={`notification notification-${type}`} role="alert">
      <span>{message}</span>
      <button className="notification-close" onClick={onClose} aria-label="Dismiss">
        ×
      </button>
    </div>
  );
}

export default Notification;