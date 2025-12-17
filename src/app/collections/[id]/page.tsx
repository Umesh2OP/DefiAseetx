"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabseClient";
import { useAccount } from "wagmi";
import toast from "react-hot-toast";

type Item = {
  id: number;
  name: string;
  image_url: string | null;
  price_eth: number | null;
};

export default function CollectionPage() {
  const params = useParams();
  const router = useRouter();

  const collectionId = Number(params.id);

  // Wallet state from RainbowKit / wagmi
  const { address, isConnected } = useAccount();

  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    async function fetchItems() {
      const { data, error } = await supabase
        .from("Collection_items")
        .select("id, name, image_url, price_eth")
        .eq("collection_id", collectionId);

      if (!error) setItems(data || []);
      setLoading(false);
    }

    if (!Number.isNaN(collectionId)) {
      fetchItems();
    }
  }, [collectionId]);

  const openBuyModal = (item: Item) => {
    if (!isConnected || !address) {
      toast.error("Please connect your wallet first.");
      return;
    }
    if (item.price_eth == null) {
      toast.error("This item is not listed for sale.");
      return;
    }
    setSelectedItem(item);
  };

  const handleConfirmBuy = async () => {
    if (!selectedItem || !address) return;

    setIsConfirming(true);

    const buyerAddress = address.toLowerCase();
    const item = selectedItem;

    // 1) record the purchase (existing behavior)
    const { error: purchaseError } = await supabase.from("purchases").insert({
      wallet_address: buyerAddress, // make sure column name matches your table
      item_id: item.id,
      price_eth: item.price_eth,
    });

    if (purchaseError) {
      console.error("Purchase insert error:", purchaseError);
      toast.error("Something went wrong while recording the purchase.");
      setIsConfirming(false);
      return;
    }

    // 2) find the related demo asset by external_item_id = this collection item id
    const { data: asset, error: assetError } = await supabase
      .from("demo_assets")
      .select("id")
      .eq("external_item_id", item.id)
      .maybeSingle();

    if (assetError) {
      console.error("Error fetching demo asset:", assetError);
    } else if (asset) {
      // 3) transfer ownership to buyer
      const { error: updateError } = await supabase
        .from("demo_assets")
        .update({ owner_address: buyerAddress })
        .eq("id", asset.id);

      if (updateError) {
        console.error("Error updating owner_address:", updateError);
      }
    }

       setIsConfirming(false);
    setSelectedItem(null);
    toast.success("Purchase successful (demo).");
    router.push("/dashboard");
    router.refresh();

  };

  if (loading) {
    return <div className="text-white p-4">Loading…</div>;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* About block only for Lil Pudgys (collection 1) */}
      {collectionId === 1 && (
        <section className="px-4 md:px-12 lg:px-20 py-10 bg-black">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold mb-4">
                Lil Pudgys
              </h1>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-4">
                Lil Pudgy, an extension of the Pudgy Penguins ecosystem, brings
                an accessible and playful charm to the NFT space. The project
                consists of thousands of unique digital penguin characters
                living on-chain.
              </p>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                The collection embraces positivity, creativity, and community,
                giving holders a fun entry point into the broader Pudgy
                universe.
              </p>
            </div>

            <div className="w-full">
              <img
                src="/download.png"
                alt="Lil Pudgys collection artwork"
                className="w-full rounded-2xl object-cover max-h-[420px]"
              />
            </div>
          </div>
        </section>
      )}

      {/* About block for Metaverse Explorers (collection 2) */}
      {collectionId === 2 && (
        <section className="px-4 md:px-12 lg:px-20 py-10 bg-black">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold mb-4">
                Metaverse Explorers
              </h1>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-4">
                Metaverse Explorers is a futuristic collection of adventurers
                traveling across digital worlds, neon cities, and on-chain
                frontiers. Each piece captures a different role in the metaverse,
                from astronauts and cyber hackers to mech pilots and scouts.
              </p>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                The collection celebrates curiosity and experimentation in Web3,
                giving holders a bold visual identity for DeFi dashboards,
                games, and virtual spaces.
              </p>
            </div>

            <div className="w-full">
              <img
                src="/metaverse.png"
                alt="Metaverse Explorers collection artwork"
                className="w-full rounded-2xl object-cover max-h-[420px]"
              />
            </div>
          </div>
        </section>
      )}

      {/* Items grid with price + hover Buy button */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-4 pb-10">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative bg-neutral-900 rounded-xl p-3 overflow-hidden"
          >
            <img
              src={item.image_url || "/fallback.png"}
              alt={item.name}
              className="w-full aspect-square object-cover rounded-lg mb-2"
            />
            <div className="font-semibold text-sm truncate">{item.name}</div>
            <div className="text-xs text-gray-400 mt-1">
              {item.price_eth != null ? `${item.price_eth} ETH` : "Not listed"}
            </div>

            {/* Hover overlay with Buy Now button */}
            <div
              className="
                pointer-events-none
                absolute inset-0
                bg-black/60
                opacity-0
                group-hover:opacity-100
                transition-opacity duration-200
                flex items-center justify-center
              "
            >
              <button
                className="pointer-events-auto px-4 py-2 rounded-full bg-indigo-500 hover:bg-indigo-400 text-sm font-semibold"
                onClick={(e) => {
                  e.stopPropagation();
                  openBuyModal(item);
                }}
              >
                Buy now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Confirm purchase modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* backdrop */}
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => !isConfirming && setSelectedItem(null)}
          />

          {/* card */}
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-neutral-950 border border-white/10 p-6 shadow-xl">
            <h2 className="text-lg font-semibold mb-3">Confirm purchase</h2>
            <div className="flex gap-4 mb-4">
              <img
                src={selectedItem.image_url || "/fallback.png"}
                alt={selectedItem.name}
                className="w-20 h-20 rounded-lg object-cover"
              />
              <div>
                <div className="font-semibold">{selectedItem.name}</div>
                <div className="text-sm text-gray-400 mt-1">
                  Price:{" "}
                  {selectedItem.price_eth != null
                    ? `${selectedItem.price_eth} ETH`
                    : "Not listed"}
                </div>
                {address && (
                  <div className="text-[11px] text-gray-500 mt-2">
                    Paying from: {address.slice(0, 6)}...{address.slice(-4)}
                  </div>
                )}
              </div>
            </div>

            <p className="text-xs text-gray-400 mb-4">
              This is a demo purchase. No real ETH will be transferred.
            </p>

            <div className="flex justify-end gap-2">
              <button
                className="px-3 py-1.5 text-xs rounded-full border border-white/20 hover:bg-white/5"
                onClick={() => !isConfirming && setSelectedItem(null)}
                disabled={isConfirming}
              >
                Cancel
              </button>
              <button
                className="px-4 py-1.5 text-xs rounded-full bg-indigo-500 hover:bg-indigo-400 font-semibold flex items-center gap-2 disabled:opacity-60"
                onClick={handleConfirmBuy}
                disabled={isConfirming}
              >
                {isConfirming && (
                  <span className="inline-block h-3 w-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                )}
                {isConfirming ? "Processing..." : "Confirm purchase"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
