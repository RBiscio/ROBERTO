"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";

export default function AdminEstimates() {
  const sessionData = useSession();
  const session = sessionData?.data;
  const status = sessionData?.status;
  const router = useRouter();

  const [estimates, setEstimates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") {
      router.push("/");
    } else if (status === "authenticated") {
      fetchEstimates();
    }
  }, [status, session, router]);

  const fetchEstimates = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/estimates");
      if (res.ok) {
        const data = await res.json();
        setEstimates(data);
      }
    } catch (e) {}
    setLoading(false);
  };

  const handleApprove = async (id: string, estimate: any) => {
    try {
      const res = await fetch(`/api/admin/estimates/${id}/invoice`, {
        method: "POST",
      });
      if (res.ok) {
        alert("Estimate approved and invoice generated!");
        generatePDF(estimate);
        fetchEstimates();
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message ?? "Error approving estimate");
      }
    } catch (err) {
      alert("Error approving estimate");
    }
  };

  const generatePDF = (estimate: any) => {
    const doc = new jsPDF();
    doc.text("INVOICE", 20, 20);
    doc.text(`Customer: ${estimate.user.name} ${estimate.user.surname}`, 20, 40);
    doc.text(`Email: ${estimate.user.email}`, 20, 50);
    doc.text(`Product: ${estimate.product.name}`, 20, 70);
    doc.text(`Prompt: ${estimate.prompt}`, 20, 80);
    doc.text(`Total Cost: E${estimate.totalCost.toFixed(2)}`, 20, 100);
    doc.save(`invoice_${estimate.id}.pdf`);
  };

  if (status === "loading" || loading) return <div>Loading...</div>;
  if (status === "unauthenticated" || (session?.user as any)?.role !== "ADMIN") return null;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Estimates & Invoices</h1>
      <div className="bg-white rounded shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Cost</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {estimates.map((est) => (
              <tr key={est.id}>
                <td className="px-6 py-4 whitespace-nowrap">{est.user.name} {est.user.surname}</td>
                <td className="px-6 py-4 whitespace-nowrap">{est.product.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">€{est.totalCost.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${est.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {est.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {est.status === "PENDING" ? (
                    <button onClick={() => handleApprove(est.id, est)} className="text-indigo-600 hover:text-indigo-900 font-medium">Approve & Generate Invoice</button>
                  ) : (
                    <button onClick={() => generatePDF(est)} className="text-gray-600 hover:text-gray-900 font-medium">Download PDF</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {estimates.length === 0 && <div className="p-6 text-center text-gray-500">No estimates found.</div>}
      </div>
    </div>
  );
}
