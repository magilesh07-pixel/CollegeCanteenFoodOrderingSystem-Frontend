function formatSeconds(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function LoginRateLimitBanner({
  maxAttempts,
  attemptsRemaining,
  lockoutSeconds,
  isLocked,
}) {
  const used = maxAttempts - attemptsRemaining;

  return (
    <div
      className={`rate-limit-box ${
        isLocked ? "locked" : used > 0 ? "warning" : ""
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="rate-limit-header">
        <span>
          {isLocked
            ? "Login Temporarily Locked"
            : `Login Rate Limit: ${attemptsRemaining}/${maxAttempts} attempts left`}
        </span>

        <div className="attempt-pips" aria-hidden="true">
          {Array.from({ length: maxAttempts }).map((_, idx) => (
            <span
              key={idx}
              className={`pip ${idx < attemptsRemaining ? "active" : "used"}`}
            />
          ))}
        </div>
      </div>

      {isLocked && (
        <p className="rate-limit-countdown">
          Too many failed login attempts. Retry in{" "}
          <strong>{formatSeconds(lockoutSeconds)}</strong>.
        </p>
      )}
    </div>
  );
}

export default LoginRateLimitBanner;
