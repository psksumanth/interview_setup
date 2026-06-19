"use client";

import { useState, useEffect } from "react";
import { AUTH_USERNAME, AUTH_PASSWORD } from "./auth-config";

const SESSION_KEY = "sd_auth";

export default function LoginGate({ children }: { children: React.ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === "1") {
      setAuthenticated(true);
    }
    setReady(true);
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (username === AUTH_USERNAME && password === AUTH_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, "1");
      setAuthenticated(true);
    } else {
      setError("Invalid username or password.");
      setPassword("");
    }
  };

  if (!ready) return null;
  if (authenticated) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[radial-gradient(ellipse_at_top_left,_#f7f2e8_0%,_#efe3cf_30%,_#e8dac2_55%,_#ddd0b7_100%)]">
      <div className="w-full max-w-sm rounded-3xl border border-black/10 bg-[#1f1d1a] p-8 shadow-[0_20px_45px_rgba(31,29,26,0.35)] text-[#f8f1e5]">
        <p className="text-xs uppercase tracking-[0.22em] text-[#d5b074]">
          System Design Studio
        </p>
        <h1 className="mt-3 text-2xl font-semibold leading-tight">
          Sign in to continue
        </h1>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="login-username"
              className="block text-sm font-medium text-[#f2d8a7]"
            >
              Username
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError(""); }}
              className="mt-2 w-full rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] px-4 py-3 text-sm outline-none transition focus:border-[#f2d8a7]/60 placeholder:text-[#f8f1e5]/35"
              placeholder="Enter username"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#f2d8a7]"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              className="mt-2 w-full rounded-2xl border border-[#f2d8a7]/20 bg-[#2c2823] px-4 py-3 text-sm outline-none transition focus:border-[#f2d8a7]/60 placeholder:text-[#f8f1e5]/35"
              placeholder="Enter password"
            />
          </div>

          {error ? (
            <p className="rounded-xl bg-red-900/30 px-4 py-2 text-sm text-red-300">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="mt-2 w-full rounded-full bg-[#d5b074] py-3 text-sm font-semibold text-[#2c2823] transition hover:brightness-110"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
