const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { skipAuth, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers || {});

  // Append Auth Header
  if (!skipAuth) {
    const token = localStorage.getItem("access_token");
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  // Ensure JSON content-type if sending body and not multipart
  if (fetchOptions.body && !(fetchOptions.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  fetchOptions.headers = headers;

  const url = `${BASE_URL}${endpoint}`;
  let response = await fetch(url, fetchOptions);

  // If 401 unauthorized, attempt token refresh
  if (response.status === 401 && !skipAuth) {
    const refreshToken = localStorage.getItem("refresh_token");
    if (refreshToken) {
      try {
        const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });

        if (refreshRes.ok) {
          const tokens = await refreshRes.json();
          localStorage.setItem("access_token", tokens.access_token);
          localStorage.setItem("refresh_token", tokens.refresh_token);

          // Retry original request with new token
          headers.set("Authorization", `Bearer ${tokens.access_token}`);
          fetchOptions.headers = headers;
          response = await fetch(url, fetchOptions);
        } else {
          // Refresh token is expired too, force logout
          handleForceLogout();
        }
      } catch (err) {
        handleForceLogout();
      }
    }
  }

  if (!response.ok) {
    let errorMessage = "An error occurred";
    try {
      const errBody = await response.json();
      errorMessage = errBody.detail || errorMessage;
    } catch (_) {}
    throw new Error(errorMessage);
  }

  // Handle empty responses
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

function handleForceLogout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user_role");
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}
