"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AdminCatalog() {
  const sessionData = useSession();
  const session = sessionData?.data;
  const status = sessionData?.status;
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") {
      router.push("/");
    } else if (status === "authenticated") {
      fetchProducts();
    }
  }, [status, session, router]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/catalog");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch(err) {}
    setLoading(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        const parsedProducts = results.data;
        // Upload to API
        try {
          const res = await fetch("/api/admin/catalog", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(parsedProducts),
          });

          if (res.ok) {
            alert("Catalog imported successfully");
            fetchProducts();
          } else {
            const data = await res.json().catch(() => null);
            alert(data?.message ?? "Error importing catalog");
          }
        } catch(err) {
            alert("Error importing catalog");
        }
      },
      error: (error) => {
        alert("Error parsing CSV");
        console.error(error);
      }
    });
  };

  if (status === "loading" || loading) return <div>Loading...</div>;
  if (status === "unauthenticated" || (session?.user as any)?.role !== "ADMIN") return null;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Catalog Management</h1>

      <div className="mb-8 p-4 bg-white rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Import CSV</h2>
        <input type="file" accept=".csv" onChange={handleFileUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
        <p className="text-sm text-gray-500 mt-2">CSV must have headers: name, category, baseCost, printCost, stock. Products with the same name and category are updated; an empty stock keeps the current one.</p>
      </div>

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Base Cost</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Print Cost</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-6 py-4 whitespace-nowrap">{p.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{p.category}</td>
                <td className="px-6 py-4 whitespace-nowrap">€{p.baseCost.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap">€{p.printCost.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap">{p.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <div className="p-6 text-center text-gray-500">No products found.</div>}
      </div>
    </div>
  );
}
