"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabseClient";
import { motion, AnimatePresence } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/pagination";
import Link from "next/link";
import { useAccount } from "wagmi";
import toast from "react-hot-toast";

type Asset = {
  price: number;
  verification_status: any;
  id: number;
  type: string;
  name: string;
  description: string;
  symbol: string | null;
  image_url: string | null;
  contract_address: string | null;
  token_id: string | null;
  external_id: string | null;
  owner_id: string | null;
  metadata_json: any;
  created_at: string;
};

type Collection = {
  item_count: number;
  id: number;
  name: string;
  creator: string;
  banner_url: string | null;
  avatar_url: string | null;
  metadata_json: any;
  created_at: string;
};

type DemoAsset = {
  id: string;
  name: string;
  asset_type: string;
  image_url: string | null;
  owner_address: string;
};

const TYPE_OPTIONS = [
  "All",
  "NFT",
  "stock",
  "metaverse_land",
  "carbon_credit",
  "real_world_token",
];

export default function AssetsPage() {
  const { address, isConnected } = useAccount();

  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState("All");

  const [demoAssets, setDemoAssets] = useState<DemoAsset[]>([]);
  const [demoLoading, setDemoLoading] = useState(true);

  const [selectedDemo, setSelectedDemo] = useState<DemoAsset | null>(null);
  const [isConfirmingDemo, setIsConfirmingDemo] = useState(false);

  useEffect(() => {
    async function fetchAssets() {
      const { data, error } = await supabase.from("assets").select("*");
      if (error) {
        alert(error.message);
      } else {
        setAssets(data || []);
      }
      setLoading(false);
    }
    fetchAssets();
  }, []);

  useEffect(() => {
    async function fetchCollections() {
      const { data, error } = await supabase.from("Collection").select("*");
      if (error) {
        alert(error.message);
      } else {
        setCollections(data || []);
      }
    }
    fetchCollections();
  }, []);

  // Load owned demo assets from demo_assets
  useEffect(() => {
    if (!address) {
      setDemoLoading(false);
      return;
    }

    const ownerAddress = address.toLowerCase();

    async function fetchDemoAssets() {
      const { data, error } = await supabase
        .from("demo_assets")
        .select("id, name, asset_type, image_url, owner_address")
        .eq("owner_address", ownerAddress)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setDemoAssets(data as DemoAsset[]);
      }
      setDemoLoading(false);
    }

    fetchDemoAssets();
  }, [address]);

  const filteredAssets = assets.filter(
    (a) =>
      (activeType === "All" || a.type === activeType) &&
      (a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.type.toLowerCase().includes(search.toLowerCase()))
  );

  const gridFade = {
    hidden: {},
    show: {
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };
  const cardFade = {
    hidden: { opacity: 0, y: 32 },
    show: { opacity: 1, y: 0 },
  };

  function calcTilt(cursorX: number, cursorY: number, rect: DOMRect) {
    const x = (cursorX - rect.left) / rect.width;
    const y = (cursorY - rect.top) / rect.height;
    return { rotateX: (y - 0.5) * 16, rotateY: (x - 0.5) * 16 };
  }

  async function handleBuyDemoAsset() {
    if (!selectedDemo || !address) return;

    setIsConfirmingDemo(true);
    const buyer = address.toLowerCase();

    // 1) record purchase in purchases table (demo price)
    const { error: purchaseError } = await supabase.from("purchases").insert({
      wallet_address: buyer,
      item_id: selectedDemo.id, // using demo asset id
      price_eth: 0.01,
    });

    if (purchaseError) {
      console.error("Purchase insert error:", purchaseError);
      toast.error("Failed to record purchase (demo).");
      setIsConfirmingDemo(false);
      return;
    }

    // 2) update owner of demo asset
    const { error: updateError } = await supabase
      .from("demo_assets")
      .update({ owner_address: buyer })
      .eq("id", selectedDemo.id);

    if (updateError) {
      console.error("Update owner error:", updateError);
      toast.error("Failed to update owner (demo).");
      setIsConfirmingDemo(false);
      return;
    }

    toast.success("Demo asset purchased and ownership updated.");
    setIsConfirmingDemo(false);
    setSelectedDemo(null);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-neutral-900 px-0 pb-24">
      {/* COLLECTIONS BANNER CAROUSEL */}
      <section className="w-full pb-2 bg-black/70">
        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={50}
          slidesPerView={1}
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          loop={collections.length > 1}
          className="rounded-xl"
        >
          {collections.map((collection) => (
            <SwiperSlide key={collection.id}>
              <Link href={`/collections/${collection.id}`}>
                <div className="relative min-h-[400px] md:min-h-[430px] xl:min-h-[480px] flex items-end border-b border-neutral-800 rounded-xl shadow-lg mx-auto max-w-full overflow-hidden mb-12 cursor-pointer">
                  {/* VIDEO OR IMAGE */}
                  {collection.banner_url &&
                  collection.banner_url.match(/\.(mp4|webm|ogg)$/i) ? (
                    <video
                      src={collection.banner_url}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover rounded-xl"
                      style={{ zIndex: 0 }}
                    />
                  ) : (
                    <img
                      src={collection.banner_url || "/fallback.png"}
                      alt="Banner"
                      className="absolute inset-0 object-cover w-full h-full rounded-xl"
                      draggable="false"
                      style={{ zIndex: 0 }}
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/85 to-transparent z-10" />
                  <div className="relative z-20 flex flex-row items-end gap-8 px-8 pb-6 w-full max-w-[1100px] mx-auto">
                    <img
                      src={collection.avatar_url || "/fallback.png"}
                      alt="Avatar"
                      className="w-28 h-28 rounded-2xl border-4 border-white shadow-xl object-cover bg-neutral-900"
                      style={{ marginBottom: "-20px" }}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-white font-extrabold text-3xl sm:text-4xl">
                          {collection.name}
                        </h2>
                      </div>
                      <div className="text-sm text-neutral-300 mt-1">
                        By{" "}
                        <span className="font-bold">{collection.creator}</span>
                      </div>
                      <div className="flex items-center gap-3 bg-black/50 rounded-xl px-7 py-4 shadow-lg border border-white/10 mt-7 w-fit">
                        <svg width="24" height="24" fill="none" aria-hidden="true">
                          <rect
                            x="3"
                            y="7"
                            width="18"
                            height="10"
                            rx="3"
                            fill="#818CF8"
                          />
                          <rect
                            x="8"
                            y="4"
                            width="8"
                            height="2"
                            rx="1"
                            fill="#C7D2FE"
                          />
                          <rect
                            x="8"
                            y="18"
                            width="8"
                            height="2"
                            rx="1"
                            fill="#C7D2FE"
                          />
                        </svg>
                        <div className="flex flex-col">
                          <span className="uppercase text-[12px] text-slate-300 font-semibold tracking-wide">
                            Items
                          </span>
                          <span className="text-2xl font-extrabold text-white tabular-nums">
                            {collection.item_count ?? "?"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* FILTER BAR */}
      <div className="w-full px-4 sm:px-16 md:px-28 pt-7 flex flex-col items-start">
        <div className="flex flex-col md:flex-row items-center gap-4 w-full">
          <input
            type="text"
            className="flex-1 bg-gray-800 text-gray-100 rounded-lg px-5 py-3 border-none outline-none focus:ring-2 focus:ring-purple-500 shadow-md placeholder:text-gray-400 transition w-full md:w-96"
            placeholder="Search assets…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            {TYPE_OPTIONS.map((t) => (
              <button
                key={t}
                onClick={() => setActiveType(t)}
                className={`px-5 py-2 rounded-2xl font-extrabold uppercase text-xs tracking-widest
                  transition border ${
                    activeType === t
                      ? "bg-purple-600 text-white border-purple-700 shadow-lg"
                      : "bg-neutral-800 text-purple-300 border-transparent hover:shadow-md hover:bg-purple-800 hover:text-white"
                  }`}
              >
                {t === "metaverse_land" ? "Metaverse" : t.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* OWNED DEMO ASSETS WITH BUY */}
      <div className="w-full px-4 sm:px-16 md:px-28 mt-10">
        <h2 className="text-lg font-semibold text-white mb-2">
          My demo assets (mock blockchain)
        </h2>
        <p className="text-[11px] text-gray-400 mb-4">
          Assets stored in the demo on-chain table, owned by your wallet
          address. You can buy them again in this demo to simulate ownership
          changes.
        </p>

        {!isConnected && (
          <p className="text-xs text-amber-400">
            Connect your wallet to interact with demo assets.
          </p>
        )}

        {isConnected && demoLoading && (
          <p className="text-xs text-gray-400">Loading demo assets…</p>
        )}

        {isConnected && !demoLoading && demoAssets.length === 0 && (
          <p className="text-xs text-gray-400">
            No demo assets yet. Create one from the dashboard or buy from a
            collection.
          </p>
        )}

        {isConnected && !demoLoading && demoAssets.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            {demoAssets.map((a) => (
              <div
                key={a.id}
                className="rounded-2xl bg-neutral-900 border border-white/10 p-4 space-y-3"
              >
                <div className="w-full aspect-square rounded-xl overflow-hidden bg-neutral-800">
                  {a.image_url ? (
                    <img
                      src={a.image_url}
                      alt={a.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[11px] text-gray-500">
                      No image
                    </div>
                  )}
                </div>
                <div className="text-sm font-semibold truncate">{a.name}</div>
                <div className="text-[11px] text-purple-300 uppercase tracking-wide">
                  {a.asset_type}
                </div>
                <div className="text-[11px] text-gray-500 break-all">
                  Owner: {a.owner_address}
                </div>
                <button
                  className="mt-2 w-full py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold"
                  onClick={() => {
                    if (!isConnected || !address) {
                      toast.error("Connect your wallet first.");
                      return;
                    }
                    setSelectedDemo(a);
                  }}
                >
                  Buy now (demo)
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ORIGINAL ASSETS GRID */}
      <div className="w-full px-4 sm:px-16 md:px-28">
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <span className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></span>
          </div>
        ) : filteredAssets.length === 0 ? (
          <div className="flex flex-col items-center mt-20">
            <svg width="48" height="48" fill="none">
              <circle cx="24" cy="24" r="24" fill="#6B21A8" />
              <text
                x="24"
                y="28"
                fontSize="24"
                fill="#fff"
                textAnchor="middle"
              >
                🛸
              </text>
            </svg>
            <div className="text-lg text-gray-300 mt-4">
              No matching assets found.
            </div>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8 mt-8"
            variants={gridFade}
            initial="hidden"
            animate="show"
          >
            <AnimatePresence>
              {filteredAssets.map((asset) => (
                <motion.div
                  key={asset.id}
                  className="bg-neutral-900 rounded-2xl overflow-hidden shadow-xl border border-neutral-800 aspect-w-1 aspect-h-1 flex flex-col relative transition group"
                  variants={cardFade}
                  whileHover={{
                    scale: 1.036,
                    boxShadow: "0 8px 24px 1.5px #a78bfa55",
                  }}
                  onMouseMove={(e) => {
                    const rect = (
                      e.currentTarget as HTMLDivElement
                    ).getBoundingClientRect();
                    const { rotateX, rotateY } = calcTilt(
                      e.clientX,
                      e.clientY,
                      rect
                    );
                    (e.currentTarget as HTMLDivElement).style.transform = `perspective(600px) scale(1.035) rotateX(${rotateX}deg) rotateY(${-rotateY}deg)`;
                  }}
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLDivElement).style.transform = "")
                  }
                  exit={{
                    opacity: 0,
                    y: 24,
                    scale: 0.95,
                    transition: { duration: 0.3 },
                  }}
                >
                  <div className="relative w-full aspect-square overflow-hidden bg-neutral-800">
                    <motion.img
                      src={asset.image_url || "/fallback.png"}
                      alt={asset.name}
                      className="object-cover w-full h-full group-hover:brightness-90 transition"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/fallback.png";
                      }}
                      initial={{ opacity: 0.78, scale: 1.014 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.03 }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                    />
                    {asset.symbol && (
                      <span className="absolute top-3 left-3 bg-purple-700 text-white text-[11px] font-extrabold px-2 py-1 rounded-full shadow uppercase">
                        {asset.symbol}
                      </span>
                    )}
                    {asset.verification_status === "verified" && (
                      <span className="absolute top-3 right-3 bg-white rounded-full p-0.5 shadow">
                        <svg viewBox="0 0 18 18" width={18} height={18}>
                          <circle cx="9" cy="9" r="8.7" fill="#fff" />
                          <path
                            fill="#38BDF8"
                            d="M7.5 11.1l-2-2 .9-.9 1.1 1.1 3-3 .9.9-3.9 3.9z"
                          ></path>
                        </svg>
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col h-full relative">
                    <span className="font-semibold text-base truncate text-white mb-1">
                      {asset.name}
                    </span>
                    <div className="flex flex-wrap items-center gap-1 mb-1">
                      {asset.verification_status && (
                        <span
                          className={`rounded text-xs px-2 font-bold tracking-wide py-1
                          ${
                            asset.verification_status === "verified"
                              ? "bg-green-600 text-white"
                              : asset.verification_status === "pending"
                              ? "bg-yellow-500 text-black"
                              : "bg-red-600 text-white"
                          }`}
                        >
                          {asset.verification_status.toUpperCase()}
                        </span>
                      )}
                      {typeof asset.price === "number" &&
                        !isNaN(asset.price) && (
                          <span className="rounded bg-gray-800 text-green-400 px-2 py-1 text-xs font-bold ml-2">
                            ₹{asset.price}
                          </span>
                        )}
                      {"fractional_enabled" in asset &&
                        (asset as any).fractional_enabled && (
                          <span className="rounded bg-blue-600 text-xs text-white px-2 py-1 font-bold ml-2">
                            FRACTIONAL
                          </span>
                        )}
                    </div>
                    <span className="uppercase text-purple-400 text-xs tracking-wide mb-1 mt-1">
                      {asset.type.replace("_", " ")}
                    </span>
                    <span className="text-gray-300 text-xs mb-1 line-clamp-2">
                      {asset.description}
                    </span>
                    {asset.metadata_json && (
                      <pre className="bg-neutral-950 text-xs font-mono text-gray-400 p-2 rounded-lg whitespace-pre-wrap mt-3">
                        {JSON.stringify(asset.metadata_json, null, 2)}
                      </pre>
                    )}
                  </div>
                  <div
                    className="pointer-events-none absolute left-0 right-0 bottom-0 z-20
                      opacity-0 translate-y-4
                      group-hover:translate-y-0 group-hover:opacity-100
                      transition-all duration-300 ease-out"
                  >
                    <button
                      className="pointer-events-auto w-full py-3 bg-gradient-to-r from-purple-700 to-purple-500 hover:from-green-600 hover:to-green-500 text-white text-base font-extrabold rounded-b-2xl shadow-xl uppercase tracking-wide"
                      tabIndex={-1}
                    >
                      Buy Now
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* DEMO BUY MODAL */}
      {selectedDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => !isConfirmingDemo && setSelectedDemo(null)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-neutral-950 border border-white/10 p-6 shadow-xl">
            <h2 className="text-lg font-semibold mb-3">Confirm demo purchase</h2>
            <div className="flex gap-4 mb-4">
              <img
                src={selectedDemo.image_url || "/fallback.png"}
                alt={selectedDemo.name}
                className="w-20 h-20 rounded-lg object-cover"
              />
              <div>
                <div className="font-semibold">{selectedDemo.name}</div>
                <div className="text-sm text-gray-400 mt-1">
                  Type: {selectedDemo.asset_type}
                </div>
                {address && (
                  <div className="text-[11px] text-gray-500 mt-2">
                    Buying with: {address.slice(0, 6)}...{address.slice(-4)}
                  </div>
                )}
              </div>
            </div>
            <p className="text-xs text-gray-400 mb-4">
              This is a demo transaction. A purchase row will be created and the
              asset&apos;s owner will be set to your wallet.
            </p>
            <div className="flex justify-end gap-2">
              <button
                className="px-3 py-1.5 text-xs rounded-full border border-white/20 hover:bg-white/5"
                onClick={() => !isConfirmingDemo && setSelectedDemo(null)}
                disabled={isConfirmingDemo}
              >
                Cancel
              </button>
              <button
                className="px-4 py-1.5 text-xs rounded-full bg-indigo-500 hover:bg-indigo-400 font-semibold flex items-center gap-2 disabled:opacity-60"
                onClick={handleBuyDemoAsset}
                disabled={isConfirmingDemo}
              >
                {isConfirmingDemo && (
                  <span className="inline-block h-3 w-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                )}
                {isConfirmingDemo ? "Processing..." : "Confirm purchase"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
