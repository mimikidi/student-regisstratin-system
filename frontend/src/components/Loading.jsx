import "../styles/Dashboard.css";

function Loading({ message = "Loading..." }) {
  return (
    <div className="loading-wrapper" role="status" aria-live="polite">
      <div className="loading-spinner" />
      <p className="loading-text">{message}</p>
    </div>
  );
}

export default Loading;
