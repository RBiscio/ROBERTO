"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const sessionData = useSession();
  const session = sessionData?.data;
  const status = sessionData?.status;
  const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") {
      router.push("/");
    } else if (status === "authenticated") {
      fetchDashboardData();
    }
  }, [status, session, router]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard");
      if (res.ok) {
        const jsonData = await res.json();
        setData(jsonData);
      }
    } catch (e) {}
    setLoading(false);
  };

  if (status === "loading" || loading) return <div className="p-8">Loading Dashboard...</div>;
  if (!data) return <div className="p-8">Error loading dashboard</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">DSP Dashboard (Descriptive, Prescriptive, Predictive)</h1>

      {/* Descriptive Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold text-gray-700">Total Revenue</h2>
          <p className="text-3xl font-bold text-green-600 mt-2">€{data.totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold text-gray-700">Approved Estimates</h2>
          <p className="text-3xl font-bold text-blue-600 mt-2">{data.approvedEstimates} / {data.totalEstimates}</p>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold text-gray-700">Total Products Sold</h2>
          <p className="text-3xl font-bold text-indigo-600 mt-2">
            {data.productsSummary.reduce((acc: number, p: any) => acc + p.sold, 0)}
          </p>
        </div>
      </div>

      {/* Predictive / Prescriptive Insights */}
      <div className="bg-white p-6 rounded shadow mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">AI Predictive Insights & Restock Suggestions</h2>
        {data.restockSuggestions.length === 0 ? (
          <p className="text-green-600 font-semibold">Inventory is looking healthy! No urgent restocks needed.</p>
        ) : (
          <ul className="space-y-4">
            {data.restockSuggestions.map((suggestion: any, index: number) => (
              <li key={index} className="flex flex-col bg-red-50 p-4 rounded border-l-4 border-red-500">
                <span className="font-bold text-red-700">{suggestion.name}</span>
                <span className="text-sm text-gray-700">Current Stock: {suggestion.currentStock} | Sales Velocity: {suggestion.salesVelocity}</span>
                <span className="text-sm text-gray-600 mt-1 italic">{suggestion.suggestion}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Product Summary */}
      <div className="bg-white rounded shadow overflow-hidden">
        <div className="p-6 bg-gray-50 border-b">
          <h2 className="text-xl font-bold text-gray-800">Inventory Status</h2>
        </div>
        <table className="min-w-full">
          <thead className="bg-white">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Stock</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items Sold</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.productsSummary.map((p: any, i: number) => (
              <tr key={i}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.stock}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.sold}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
