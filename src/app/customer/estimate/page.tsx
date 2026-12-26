"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function CreateEstimate() {
  const sessionData = useSession();
  const session = sessionData?.data;
  const status = sessionData?.status;
  const router = useRouter();

  const [prompt, setPrompt] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [estimateResult, setEstimateResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated") {
      fetchProducts();
    }
  }, [status, router]);

  const fetchProducts = async () => {
    // We reuse the catalog API, but it's restricted to admin. Let's create a public or customer catalog API endpoint or fetch differently.
    // For now, let's assume we create a generic GET /api/products route, but since we haven't, let's create it.
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
        if (data.length > 0) setSelectedProductId(data[0].id);
      }
    } catch (e) {}
  };

  const handleGenerate = async () => {
    if (!prompt || !selectedProductId) return;
    setLoading(true);
    try {
      const res = await fetch("/api/customer/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, productId: selectedProductId }),
      });
      if (res.ok) {
        const data = await res.json();
        setEstimateResult(data);
      }
    } catch (err) {
      alert("Error generating estimate");
    }
    setLoading(false);
  };

  if (status === "loading") return <div>Loading...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Create Custom Item</h1>

      <div className="bg-white p-6 rounded shadow mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">Describe what you want to print (Prompt for AI)</label>
        <textarea
          rows={4}
          className="w-full px-3 py-2 border rounded-md mb-4"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. A futuristic cyberpunk cat drinking coffee..."
        ></textarea>

        <label className="block text-sm font-medium text-gray-700 mb-2">Select a product</label>
        <select
          className="w-full px-3 py-2 border rounded-md mb-4"
          value={selectedProductId}
          onChange={(e) => setSelectedProductId(e.target.value)}
        >
          <option value="" disabled>Select product...</option>
          {products.map(p => (
            <option key={p.id} value={p.id}>{p.name} - {p.category}</option>
          ))}
        </select>

        <button
          onClick={handleGenerate}
          disabled={loading || !prompt || !selectedProductId}
          className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate AI Image & Estimate"}
        </button>
      </div>

      {estimateResult && (
        <div className="bg-white p-6 rounded shadow text-center">
          <h2 className="text-2xl font-bold mb-4">Your Custom Preview</h2>
          <img src={estimateResult.imageUrl} alt="AI Preview" className="mx-auto rounded-lg mb-4" />
          <p className="text-lg mb-2">Total Estimated Cost: <strong>€{estimateResult.totalCost.toFixed(2)}</strong></p>
          <p className="text-sm text-gray-500 mb-4">Status: {estimateResult.status}</p>
          <p className="text-sm text-green-600 font-semibold">Estimate saved successfully!</p>
        </div>
      )}
    </div>
  );
}
