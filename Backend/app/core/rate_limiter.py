"""
In-memory sliding-window rate limiter for authentication endpoints.

Provides two layers of protection:
  1. Per-email account lockout (5 failed attempts → 15 min lock)
  2. Per-IP global rate limit (20 attempts/min across all accounts)

Thread-safe for use with uvicorn workers.
"""

import time
import threading
from collections import defaultdict
from typing import Optional, Tuple


class _SlidingWindow:
    """Tracks timestamps of events within a rolling window."""

    def __init__(self, window_seconds: int, max_events: int):
        self.window = window_seconds
        self.max_events = max_events
        self._events: list[float] = []

    def _prune(self, now: float) -> None:
        cutoff = now - self.window
        self._events = [t for t in self._events if t > cutoff]

    def record(self) -> None:
        now = time.time()
        self._prune(now)
        self._events.append(now)

    def is_exceeded(self) -> bool:
        self._prune(time.time())
        return len(self._events) >= self.max_events

    def count(self) -> int:
        self._prune(time.time())
        return len(self._events)

    def reset(self) -> None:
        self._events.clear()


class LoginRateLimiter:
    """
    Two-tier rate limiter for login attempts.

    - **Account-level**: Tracks consecutive failed logins per email.
      After `max_failed` failures the account is soft-locked for `lockout_seconds`.
    - **IP-level**: Limits total login requests from a single IP
      within a rolling window.
    """

    # --- defaults ---
    MAX_FAILED_PER_ACCOUNT = 5
    LOCKOUT_SECONDS = 15 * 60          # 15 minutes
    IP_WINDOW_SECONDS = 60             # 1-minute window
    IP_MAX_REQUESTS = 20               # max 20 attempts per IP per minute

    def __init__(
        self,
        max_failed: int = MAX_FAILED_PER_ACCOUNT,
        lockout_seconds: int = LOCKOUT_SECONDS,
        ip_window: int = IP_WINDOW_SECONDS,
        ip_max: int = IP_MAX_REQUESTS,
    ):
        self.max_failed = max_failed
        self.lockout_seconds = lockout_seconds

        self._lock = threading.Lock()

        # email → {"count": int, "locked_until": float | None}
        self._accounts: dict[str, dict] = defaultdict(
            lambda: {"count": 0, "locked_until": None}
        )

        # ip → SlidingWindow
        self._ip_windows: dict[str, _SlidingWindow] = {}
        self._ip_window_secs = ip_window
        self._ip_max = ip_max

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def check_account(self, email: str) -> Tuple[bool, Optional[int]]:
        """
        Returns (allowed, remaining_seconds_if_locked).
        Call BEFORE attempting authentication.
        """
        email_lower = email.lower()
        with self._lock:
            entry = self._accounts[email_lower]
            if entry["locked_until"] is not None:
                remaining = int(entry["locked_until"] - time.time())
                if remaining > 0:
                    return False, remaining
                # Lock expired – reset
                entry["count"] = 0
                entry["locked_until"] = None
            return True, None

    def check_ip(self, ip: str) -> Tuple[bool, Optional[int]]:
        """
        Returns (allowed, retry_after_seconds).
        Call BEFORE attempting authentication.
        """
        with self._lock:
            window = self._ip_windows.get(ip)
            if window is None:
                window = _SlidingWindow(self._ip_window_secs, self._ip_max)
                self._ip_windows[ip] = window
            if window.is_exceeded():
                return False, self._ip_window_secs
            return True, None

    def record_failed(self, email: str, ip: str) -> Tuple[int, bool]:
        """
        Record a failed login.  Returns (remaining_attempts, is_now_locked).
        """
        email_lower = email.lower()
        with self._lock:
            # IP tracking
            window = self._ip_windows.get(ip)
            if window is None:
                window = _SlidingWindow(self._ip_window_secs, self._ip_max)
                self._ip_windows[ip] = window
            window.record()

            # Account tracking
            entry = self._accounts[email_lower]
            entry["count"] += 1
            remaining = max(0, self.max_failed - entry["count"])

            is_locked = False
            if entry["count"] >= self.max_failed:
                entry["locked_until"] = time.time() + self.lockout_seconds
                is_locked = True

            return remaining, is_locked

    def record_success(self, email: str) -> None:
        """Reset failed counter on successful login."""
        email_lower = email.lower()
        with self._lock:
            if email_lower in self._accounts:
                self._accounts[email_lower] = {"count": 0, "locked_until": None}

    def get_remaining_attempts(self, email: str) -> int:
        """How many attempts are left before lockout."""
        email_lower = email.lower()
        with self._lock:
            entry = self._accounts[email_lower]
            return max(0, self.max_failed - entry["count"])

    def cleanup(self) -> None:
        """Periodic housekeeping – remove stale entries."""
        now = time.time()
        with self._lock:
            stale_emails = [
                e for e, v in self._accounts.items()
                if v["count"] == 0 and (v["locked_until"] is None or v["locked_until"] < now)
            ]
            for e in stale_emails:
                del self._accounts[e]


# Singleton – shared across the application
login_rate_limiter = LoginRateLimiter()
