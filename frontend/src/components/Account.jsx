import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { request } from "../pages/stay";
import { Mark } from "./Horizon";
import swing from "../photos/570357285.webp";
import "./Account.css";

const demo = false;
const client = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
const recovery = true;
const titles = { login: "Welcome back", signup: "Create account", verify: "Verify your email", forgot: "Forgot password?", reset: "New password", done: "Email verified", changed: "Password updated" };
let googleReady;
let receiveGoogleCredential;

function initializeGoogle() {
  googleReady ??= new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve(window.google.accounts.id);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    const fail = () => {
      script.remove();
      reject(new Error("Google Identity Services failed to load."));
    };
    script.addEventListener("error", fail, { once: true });
    script.addEventListener("load", () => {
      const api = window.google?.accounts?.id;
      if (api) resolve(api);
      else fail();
    }, { once: true });
    document.head.appendChild(script);
  }).then(api => {
    api.initialize({
      client_id: client,
      ux_mode: "popup",
      use_fedcm_for_button: true,
      callback: ({ credential }) => {
        if (credential) receiveGoogleCredential?.(credential);
      },
    });
    return api;
  }).catch(error => {
    googleReady = undefined;
    throw error;
  });
  return googleReady;
}

function Google({ send }) {
  const ref = useRef(null), callback = useRef(send);
  callback.current = send;
  const [failed, fail] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!client || demo) return;
    const button = ref.current;
    const receive = credential => callback.current(credential);
    let active = true;
    initializeGoogle().then(api => {
      if (!active) return;
      receiveGoogleCredential = receive;
      api.renderButton(button, { theme: "outline", size: "large", text: "continue_with", shape: "pill" });
    }).catch(() => {
      if (active) fail(true);
    });
    return () => {
      active = false;
      if (receiveGoogleCredential === receive) receiveGoogleCredential = undefined;
      button.replaceChildren();
    };
  }, [attempt]);
  if (demo) return <button type="button" className="googleDemo" onClick={() => send("")}><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.3q0-1.2-.2-2H12v4h6q-.4 2-2.3 3.1v3h3q3.9-3 3.9-8.1" /><path fill="#34A853" d="M12 23q4 0 6.7-2.6l-3-3Q10 21 5.6 14H2v3q3 6 10 6" /><path fill="#FBBC05" d="M2 17q-2.3-5 0-10h3.6v7z" /><path fill="#EA4335" d="M2 7Q8-3 19.4 3.7l-3 3Q9 3 5.6 10z" /></svg>Continue with Google · Demo</button>;
  if (!client) {
    return <p>Google sign-in is not configured.</p>;
  }

  if (failed) {
    return <div>
      <p role="status">Google sign-in couldn’t load. Try again or continue with email.</p>
      <button type="button" onClick={() => { fail(false); retry(n => n + 1); }}>Retry Google sign-in</button>
    </div>;
  }

  return <div ref={ref} />;
}
export default function Account({ mode }) {
  const { state } = useLocation(), go = useNavigate();
  const [step, set] = useState(mode), [email, mail] = useState(""), [error, warn] = useState(""), [busy, wait] = useState(false), [show, toggle] = useState(false);
  const from = state?.from;
  const target = ["/booking", "/my-bookings"].includes(from?.pathname) ? from.pathname + (from.search || "") : "/";
  const login = step === "login", signup = step === "signup", reset = step === "reset", forgot = step === "forgot", otp = reset || step === "verify", done = ["done", "changed"].includes(step);
  async function post(path, data) {
    if (demo) return {};
    return request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }, "auth");
  }
  async function run(action) {
    if (busy) return;
    wait(true); warn("");
    try { await action() } catch (e) { warn(e.message || "Please try again.") } finally { wait(false) }
  }
  function finish(data) {
    if (!demo) {
      if (!data.access_token) throw Error("Sign-in failed.");
      localStorage.setItem("user", JSON.stringify(data.user || null));
      localStorage.setItem("access_token", data.access_token);
    }
    go(demo && target === "/my-bookings" ? "/rooms" : target, { replace: true });
  }
  async function code() {
    await post(reset || forgot ? "forgot-password" : "email/send-otp", { email: email.trim().toLowerCase() });
    set(reset || forgot ? "reset" : "verify");
  }
  function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const address = email.trim().toLowerCase();
    run(async () => {
      if ((signup || reset) && f.password !== f.confirm) throw Error("Passwords must match.");
      if (login) return finish(await post("login", { email: address, password: f.password }));
      if (signup) { await post("register", { full_name: f.full_name.trim(), email: address, password: f.password }); set("verify"); await code() }
      else if (forgot) await code();
      else if (reset) { await post("reset-password", { email: address, otp: f.otp, new_password: f.password }); set("changed") }
      else { await post("email/verify-otp", { email: address, otp: f.otp }); set("done") }
    });
  }
  return <div className="ah accountPage"><div className="accountBox">
    <aside style={{ backgroundImage: "linear-gradient(transparent 20%,#28160bea),url(" + swing + ")" }}><Mark /><h2>Aadhya Homestay</h2><span>Shivapur · Hampi</span></aside>
    <section><Link to={from?.pathname === "/booking" ? "/rooms" + from.search : "/"}>← {from?.pathname === "/booking" ? "Back to rooms" : "Home"}</Link>
      <h1>{titles[step]}</h1>
      {demo && <p className="demoNote">Preview only · Use sample details. No emails or bookings will be sent.</p>}
      {done ? <Link className="ahAction" to="/login" state={state}>Back to login →</Link> : <>
        {(login || signup) && <Google send={credential => run(async () => finish(await post("google", { credential })))} />}
        {forgot && <p>{demo || recovery ? "Enter your verified email. If eligible, you’ll receive a code valid for five minutes. Wait one minute before resending." : "Password reset is not yet available. Contact the host for help."}</p>}
        {otp && <p>Enter the code for {email}. {demo && "Use 123456 for this demo."}</p>}
        <form key={step} onSubmit={submit}>
          {signup && <label>Full name<input name="full_name" autoComplete="name" required /></label>}
          {!otp && <label>Email<input type="email" value={email} onChange={e => mail(e.target.value)} autoComplete="email" required placeholder="you@example.com" /></label>}
          {otp && <label>Verification code<input name="otp" autoComplete="one-time-code" inputMode="numeric" pattern={demo ? "123456" : "[0-9]{6}"} required /></label>}
          {(login || signup || reset) && <label>{reset ? "New password (12–128 characters)" : "Password"}<span className="passWrap"><input name="password" type={show ? "text" : "password"} autoComplete={login ? "current-password" : "new-password"} required /><button type="button" onClick={() => toggle(!show)}>{show ? "Hide" : "Show"}</button></span></label>}
          {(signup || reset) && <label>Confirm password<input name="confirm" type={show ? "text" : "password"} autoComplete="new-password" required /></label>}
          {login && <Link to="/forgot-password" state={state}>Forgot password?</Link>}
          {error && <div role="alert">{error}</div>}
          <button className="goAccount" disabled={busy || (forgot && !demo && !recovery)}>{busy ? "Please wait…" : login ? "Log in" : signup ? "Create account" : forgot ? "Send reset code" : reset ? "Reset password" : "Verify email"} →</button>
        </form>
        {otp && <div className="codeRow"><a href="https://mail.google.com/" target="_blank" rel="noopener noreferrer"><svg width="21" height="16" viewBox="0 0 24 18" aria-hidden="true"><path fill="#4285f4" d="M0 4h5v14H0z" /><path fill="#34a853" d="M19 4h5v14h-5z" /><path fill="#ea4335" d="M0 0h3l9 7 9-7h3v6l-12 8L0 6z" /></svg> Open Gmail</a><button disabled={busy} onClick={() => run(async () => { await code(); warn(demo ? "Demo code · 123456" : "Code requested.") })}>Resend code</button></div>}
        <p>{login ? "New to Aadhya? " : ""}<Link to={login ? "/signup" : "/login"} state={state}>{login ? "Create account" : "Back to login"}</Link></p>
        {forgot && !demo && !recovery && <Link to="/host">Contact host</Link>}
      </>}
    </section></div></div>;
}
