import { useState } from "react";

export default function LoginSignup() {
  const [mode, setMode] = useState("login");
  const isLogin = mode === "login";

  return (
    <div className="wrap flex justify-center py-16">
      <div className="w-full max-w-md border border-ink/10 bg-white p-8">
        <div className="mb-6 flex border border-ink/15">
          {["login", "signup"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wide ${mode === m ? "bg-ink text-stonewash" : "text-ink"}`}
            >
              {m === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>

        <h1 className="text-3xl font-extrabold uppercase">{isLogin ? "Welcome back" : "Create account"}</h1>
        <form className="mt-6 grid gap-4" onSubmit={(e) => e.preventDefault()}>
          {!isLogin && <input className="field" placeholder="Full name" />}
          <input className="field" type="email" placeholder="Email address" />
          <input className="field" type="password" placeholder="Password" />
          <button className="btn btn-copper w-full">{isLogin ? "Log in" : "Sign up"}</button>
        </form>
        <p className="mt-4 text-center text-sm text-clay/70">
          {isLogin ? "New here? " : "Already have an account? "}
          <button onClick={() => setMode(isLogin ? "signup" : "login")} className="font-bold text-copper">
            {isLogin ? "Create one" : "Log in"}
          </button>
        </p>
      </div>
    </div>
  );
}
