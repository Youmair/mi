"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AdminLogin() {
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: pwd }),
    });
    if (res.ok) window.location.reload();
    else setError("Incorrect password");
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="mb-4 text-2xl font-semibold">Admin login</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block text-sm">
          Password
          <Input
            type="password"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            autoFocus
          />
        </label>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <Button type="submit" className="w-full">
          Sign in
        </Button>
      </form>
    </div>
  );
}
