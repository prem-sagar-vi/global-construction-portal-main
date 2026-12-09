
import { useState, type FormEvent } from "react";
import "./LoginPage.css";

interface LoginResponse {
  token?: string;
  accessToken?: string;
  username?: string;
  role?: string;
  message?: string;
}

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const API_BASE_URL =
        import.meta.env.VITE_API_BASE_URL ||
        // "http://localhost:8081";
              "https://globalconstruction.onrender.com";


      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            usernameOrEmail: username.trim(),
            password,
          }),
        }
      );

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Invalid username or password."
        );
      }

      const token = data.token || data.accessToken;

      if (!token) {
        throw new Error(
          "The server did not return an authentication token."
        );
      }

      // Save the token for use in authenticated API requests.
      localStorage.setItem("gc_token", token);

      if (data.username) {
        localStorage.setItem("gc_username", data.username);
      }

      if (data.role) {
        localStorage.setItem("gc_role", data.role);
      }

      // Open the main application after successful login.
     window.location.replace("/app/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="gc-login-page">
      <section className="gc-login-card">
        <div className="gc-login-brand">
          <div className="gc-login-logo">
            <img src="/gc_logo.png" alt="Global Construction logo" />
          </div>

          <div>
            <h2>GLOBAL CONSTRUCTION</h2>
            <p>Company Management Portal</p>
          </div>
        </div>

        <div className="gc-login-heading">
          <h1>Welcome Back</h1>
          <p>Sign in to continue to your account.</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="gc-login-field">
            <label htmlFor="gc-username">Username</label>

            <input
              id="gc-username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(event) =>
                setUsername(event.target.value)
              }
              autoComplete="username"
              required
            />
          </div>

          <div className="gc-login-field">
            <label htmlFor="gc-password">Password</label>

            <div className="gc-password-wrapper">
              <input
                id="gc-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="gc-password-toggle"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <div className="gc-login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="gc-login-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <footer className="gc-login-footer">
          <span>Secure Company Portal</span>
          <span>
            © {new Date().getFullYear()} Global Construction
          </span>
        </footer>
      </section>
    </main>
  );
}
