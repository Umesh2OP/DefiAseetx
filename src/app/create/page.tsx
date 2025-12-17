"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabseClient";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";
import crypto from "crypto";

const ASSET_TYPES = ["NFT", "Carbon Credit", "Tokenized Bond", "Other"];

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function makeContentHash(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function makeFakeTxHash() {
  return "0x" + crypto.randomBytes(32).toString("hex");
}

export default function CreateAssetPage() {
  const router = useRouter();
  const { address } = useAccount();

  const [name, setName] = useState("");
  const [assetType, setAssetType] = useState("NFT");
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!address) {
      setError("Please connect your wallet first.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const shortUrl = slugify(name);
    const owner = address.toLowerCase();

    const contentToHash = [name, assetType, imageUrl || "", owner].join("|");
    const contentHash = makeContentHash(contentToHash);
    const fakeTxHash = makeFakeTxHash();

    const { data, error } = await supabase
      .from("demo_assets")
      .insert({
        name,
        asset_type: assetType,
        image_url: imageUrl || null,
        short_url: shortUrl,
        owner_address: owner,
        content_hash: contentHash,
        fake_tx_hash: fakeTxHash,
      })
      .select()
      .single();

    if (error) {
      console.error(error);
      setError("Failed to create asset. Please try again.");
      setSubmitting(false);
      return;
    }

    console.log("Created asset:", data);
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-black text-white px-4 md:px-10 lg:px-16 py-8">
      <div className="max-w-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Create asset</h1>
            <p className="text-xs md:text-sm text-gray-400 mt-1">
              Create a mock on‑chain asset. Ownership and a content hash are
              stored in Supabase to simulate blockchain verification.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.back()}
            className="text-xs text-gray-400 hover:text-white underline-offset-2 hover:underline"
          >
            Back
          </button>
        </div>

        {!address && (
          <p className="mb-4 text-xs text-amber-400">
            Connect your wallet on the dashboard before creating an asset.
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl bg-neutral-900 border border-white/10 p-5 md:p-6"
        >
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-300">
              Asset name
            </label>
            <input
              className="w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Community Solar NFT #1"
              required
            />
            <p className="text-[11px] text-gray-500">
              This name appears on cards and detail views.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-300">
              Asset type
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {ASSET_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setAssetType(t)}
                  className={`rounded-lg border px-3 py-2 text-left transition ${
                    assetType === t
                      ? "border-indigo-500 bg-indigo-500/20 text-white"
                      : "border-white/15 bg-black/30 text-gray-300 hover:border-white/40"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-gray-500">
              Choose whether this record represents an NFT, carbon credit, or
              another tokenized asset.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-300">
              Thumbnail image URL
            </label>
            <input
              className="w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.example.com/my-asset.png"
            />
            <p className="text-[11px] text-gray-500">
              Optional. Any image URL will work for the demo.
            </p>
          </div>

          {name && (
            <div className="rounded-lg bg-black/40 border border-white/10 px-3 py-2">
              <div className="text-[11px] text-gray-400 mb-0.5">
                Preview URL slug
              </div>
              <div className="text-xs font-mono text-gray-200">
                /assets/{slugify(name) || "your-asset"}
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/40 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-1">
            <p className="text-[11px] text-gray-500">
              On submit, a content hash and fake transaction hash are stored so
              you can demonstrate verification in your project.
            </p>
            <button
              type="submit"
              disabled={submitting || !name}
              className="rounded-lg bg-indigo-500 hover:bg-indigo-400 px-4 py-2 text-xs md:text-sm font-semibold disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Create asset"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
