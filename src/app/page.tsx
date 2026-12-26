"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === "loading") {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <nav className="bg-white shadow px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">artigian intelligence</h1>
        <div>
          {status === "authenticated" ? (
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Welcome, {session?.user?.name}</span>
              <button onClick={() => signOut()} className="text-red-600 hover:underline">Sign Out</button>
            </div>
          ) : (
            <div className="space-x-4">
              <Link href="/auth/login" className="text-blue-600 hover:underline">Login</Link>
              <Link href="/auth/register" className="text-blue-600 hover:underline">Register</Link>
            </div>
          )}
        </div>
      </nav>

      <main className="flex-grow p-8 flex flex-col items-center justify-center">
        {status === "unauthenticated" && (
          <div className="text-center">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Benvenuto nel tuo gestionale Custom</h2>
            <p className="text-lg text-gray-600 mb-8">Registrati o accedi per esplorare i prodotti e generare preventivi con AI.</p>
          </div>
        )}

        {status === "authenticated" && (session?.user as any)?.role === "CUSTOMER" && (
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Area Cliente</h2>
            <Link href="/customer/estimate">
              <button className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 font-semibold text-lg">
                Genera Preventivo & Immagine AI
              </button>
            </Link>
          </div>
        )}

        {status === "authenticated" && (session?.user as any)?.role === "ADMIN" && (
          <div className="w-full max-w-4xl text-center">
            <h2 className="text-3xl font-bold mb-8">Dashboard Amministratore</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Link href="/admin/dashboard" className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition">
                <h3 className="text-xl font-semibold mb-2">DSP Analytics</h3>
                <p className="text-gray-600">Visualizza statistiche vendite, entrate e suggerimenti di restock predittivi.</p>
              </Link>
              <Link href="/admin/catalog" className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition">
                <h3 className="text-xl font-semibold mb-2">Gestione Catalogo</h3>
                <p className="text-gray-600">Importa CSV e aggiorna il magazzino e i prezzi dei prodotti.</p>
              </Link>
              <Link href="/admin/estimates" className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition">
                <h3 className="text-xl font-semibold mb-2">Preventivi e Fatture</h3>
                <p className="text-gray-600">Approva i preventivi dei clienti e genera le fatture PDF.</p>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
