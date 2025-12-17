"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabseClient";
import { useAccount } from "wagmi";
import Link from "next/link";

type PurchaseRow = {
  id: number;
  created_at: string;
  price_eth: number | null;
  item: any;
};

type DemoAsset = {
  id: string;
  name: string;
  asset_type: string;
  image_url: string | null;
};

export default function DashboardPage() {
  const { address, isConnected } = useAccount();
  const [purchases, setPurchases] = useState<PurchaseRow[]>([]);
  const [myAssets, setMyAssets] = useState<DemoAsset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) {
      setLoading(false);
      return;
    }

    const walletAddress = address.toLowerCase(); // IMPORTANT: lowercase once
    const lower = walletAddress;

    async function fetchPurchasesAndAssets() {
      const [
        { data: purchasesData, error: purchasesError },
        { data: assetsData, error: assetsError },
      ] = await Promise.all([
        supabase
          .from("purchases")
          .select(
            `
            id,
            created_at,
            price_eth,
            item:item_id (
              id,
              name,
              image_url
            )
          `
          )
          .eq("wallet_address", walletAddress)
          .order("created_at", { ascending: false }),
        supabase
          .from("demo_assets")
          .select("id, name, asset_type, image_url")
          .eq("owner_address", lower)
          .order("created_at", { ascending: false }),
      ]);

      console.log("Dashboard purchases raw:", purchasesData, purchasesError);
      console.log("Dashboard assets raw:", assetsData, assetsError);

      if (!purchasesError && purchasesData) {
        setPurchases(purchasesData as any);
      }
      if (!assetsError && assetsData) {
        setMyAssets(assetsData as DemoAsset[]);
      }
      setLoading(false);
    }

    fetchPurchasesAndAssets();
  }, [address]);

  const totalSpent = purchases.reduce((sum, p) => sum + (p.price_eth ?? 0), 0);
  const lastPurchase = purchases[0];

  return (
    <div className="min-h-screen bg-black text-white px-4 md:px-10 lg:px-16 py-8">
      {/* Top bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Dashboard
          </h1>
          <p className="text-xs md:text-sm text-gray-400 mt-1">
            Overview of your demo NFT activity and collections.
          </p>
        </div>

        <div className="rounded-full bg-neutral-900 border border-white/10 px-4 py-2 text-xs md:text-sm flex items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          {isConnected && address ? (
            <span className="font-mono">
              {address.slice(0, 6)}...{address.slice(-4)}
            </span>
          ) : (
            <span className="text-gray-400">Wallet not connected</span>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-500/20 via-indigo-500/5 to-transparent border border-indigo-500/40 p-4">
          <div className="text-xs text-gray-400 mb-1">Total spent (demo)</div>
          <div className="text-2xl font-semibold">
            {totalSpent.toFixed(2)} ETH
          </div>
          <div className="text-[11px] text-gray-500 mt-1">
            Sum of all your recorded demo purchases.
          </div>
        </div>

        <div className="rounded-2xl bg-neutral-900 border border-white/10 p-4">
          <div className="text-xs text-gray-400 mb-1">Total items</div>
          <div className="text-2xl font-semibold">{purchases.length}</div>
          <div className="text-[11px] text-gray-500 mt-1">
            Number of NFTs you have “bought” on this demo.
          </div>
        </div>

        <div className="rounded-2xl bg-neutral-900 border border-white/10 p-4">
          <div className="text-xs text-gray-400 mb-1">Last activity</div>
          <div className="text-sm font-medium">
            {lastPurchase
              ? new Date(lastPurchase.created_at).toLocaleString()
              : "No activity yet"}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">
            Timestamp of your most recent purchase.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent purchases */}
        <div className="lg:col-span-2 rounded-2xl bg-neutral-900 border border-white/10 p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold tracking-wide">
              Recent purchases
            </h2>
            <span className="text-[11px] text-gray-500">
              Latest activity from this wallet.
            </span>
          </div>

          {!isConnected && (
            <p className="text-xs text-gray-400">
              Connect your wallet to see your purchases.
            </p>
          )}

          {isConnected && loading && (
            <p className="text-xs text-gray-400">Loading purchases…</p>
          )}

          {isConnected && !loading && purchases.length === 0 && (
            <p className="text-xs text-gray-400">
              No purchases yet. Browse a collection and buy your first NFT.
            </p>
          )}

          {isConnected && !loading && purchases.length > 0 && (
            <div className="space-y-3 mt-2">
              {purchases.slice(0, 5).map((p) => {
                const firstItem = Array.isArray(p.item) ? p.item[0] : p.item;

                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 rounded-xl bg-black/40 border border-white/5 p-3"
                  >
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-neutral-800 flex-shrink-0">
                      {firstItem?.image_url ? (
                        <img
                          src={firstItem.image_url}
                          alt={
                            firstItem.name ??
                            (firstItem?.id
                              ? `Item #${firstItem.id}`
                              : "Item")
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {firstItem?.name ??
                          (firstItem?.id ? `Item #${firstItem.id}` : "Item")}
                      </div>
                      <div className="text-[11px] text-gray-500">
                        {new Date(p.created_at).toLocaleString()}
                      </div>
                    </div>

                    <div className="text-xs font-semibold">
                      {p.price_eth != null ? `${p.price_eth} ETH` : "-"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick links + info */}
        <div className="space-y-4">
          {/* Create assets */}
          <div className="rounded-2xl bg-neutral-900 border border-white/10 p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold">Create assets</h2>
              <Link
                href="/create"
                className="text-xs px-3 py-1 rounded-full bg-indigo-500 text-white hover:bg-indigo-400 transition-colors"
              >
                Create
              </Link>
            </div>
            <p className="text-[11px] text-gray-500">
              Add demo assets to your profile. This simulates minting without
              using the real blockchain.
            </p>
          </div>

          {/* My assets preview + List button */}
          <div className="rounded-2xl bg-neutral-900 border border-white/10 p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold">My assets</h2>
              <span className="text-[11px] text-gray-500">
                {myAssets.length} created
              </span>
            </div>

            {!isConnected && (
              <p className="text-[11px] text-gray-500">
                Connect your wallet to see created assets.
              </p>
            )}

            {isConnected && !loading && myAssets.length === 0 && (
              <p className="text-[11px] text-gray-500">
                No assets yet. Use “Create” above to add one.
              </p>
            )}

            {isConnected && !loading && myAssets.length > 0 && (
              <div className="space-y-2 mt-1">
                {myAssets.slice(0, 3).map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center gap-2 rounded-xl bg-black/40 border border-white/5 px-3 py-2"
                  >
                    <div className="w-8 h-8 rounded-md overflow-hidden bg-neutral-800 flex-shrink-0">
                      {a.image_url ? (
                        <img
                          src={a.image_url}
                          alt={a.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[9px] text-gray-500">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {a.name}
                      </div>
                      <div className="text-[10px] text-gray-500 truncate">
                        {a.asset_type}
                      </div>
                    </div>
                    <button
                      className="text-[10px] px-2 py-1 rounded-full border border-indigo-400 text-indigo-200 hover:bg-indigo-500/20"
                      onClick={async () => {
                        if (!address) return;
                        const priceStr = window.prompt(
                          "Enter price in ETH for this asset:"
                        );
                        if (!priceStr) return;
                        const price = Number(priceStr);
                        if (!price || price <= 0) {
                          alert("Please enter a valid positive number.");
                          return;
                        }

                        const { error } = await supabase
                          .from("demo_listings")
                          .insert({
                            asset_id: a.id,
                            seller_address: address.toLowerCase(),
                            price_eth: price,
                            status: "active",
                          });

                        if (error) {
                          console.error("Listing error:", error);
                          alert("Failed to create listing (demo).");
                        } else {
                          alert(
                            "Listing created (demo). It will now appear in the marketplace."
                          );
                        }
                      }}
                    >
                      List
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Explore collections */}
          <div className="rounded-2xl bg-neutral-900 border border-white/10 p-4">
            <h2 className="text-sm font-semibold mb-3">Explore collections</h2>
            <div className="space-y-2 text-xs">
              <Link
                href="/collections/1"
                className="flex items-center justify-between rounded-xl bg-black/40 border border-white/5 px-3 py-2 hover:bg-white/5 transition-colors"
              >
                <span>Lil Pudgys</span>
                <span className="text-[10px] text-gray-400">View</span>
              </Link>
              <Link
                href="/collections/2"
                className="flex items-center justify-between rounded-xl bg-black/40 border border-white/5 px-3 py-2 hover:bg-white/5 transition-colors"
              >
                <span>Metaverse Explorers</span>
                <span className="text-[10px] text-gray-400">View</span>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-indigo-500/20 via-indigo-500/5 to-transparent border border-indigo-500/40 p-4 text-xs">
            <h2 className="text-sm font-semibold mb-2">What is this demo?</h2>
            <p className="text-gray-300">
              This dashboard tracks your mock NFT purchases and created assets
              using your connected wallet address. No real ETH is moved, but the
              UX matches a real marketplace flow.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
