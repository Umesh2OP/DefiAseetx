"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabseClient";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";


export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);


  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Signup successful! Redirecting...");
      setTimeout(() => router.push("/"), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-purple-900 to-indigo-950 flex items-center justify-center px-4">
      <div className="bg-white/10 p-10 rounded-3xl shadow-xl backdrop-blur-xl w-full max-w-md border border-white/20">
        {/* App Title Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">
            DefiAssets
            <span className="text-purple-400">X</span>
          </h1>
          <p className="text-sm text-white/60 mt-2">
            Join the decentralized world of digital assets.
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSignup} className="space-y-5">
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
          />
          <input
            type="password"
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 rounded-lg text-white font-semibold shadow-lg transition"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>


        {/* Divider */}
<div className="my-6 flex items-center justify-center">
  <div className="h-px bg-white/20 w-1/3" />
  <span className="text-white/50 text-xs px-2">or</span>
  <div className="h-px bg-white/20 w-1/3" />
</div>

<button
  type="button"
  onClick={async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
    });
    if (error) toast.error(error.message);
  }}
  className="w-full py-3 bg-white text-black flex items-center justify-center gap-2 rounded-lg font-semibold hover:bg-gray-100 transition"
>
  <FcGoogle className="text-xl" />
  Continue with Google
</button>
        
        

        {/* Footer */}
        <p className="text-center text-white/60 mt-6">
          Already have an account?{" "}
          <a href="/login" className="text-purple-400 hover:text-purple-300 underline">
            Login here
          </a>
        </p>
      </div>
    </div>
  );
}
