import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot, where } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { Listing } from "../types";
import ListingCard from "../components/marketplace/ListingCard";
import { Search, SlidersHorizontal, Plus } from "lucide-react";
import { Link } from "react-router-dom";

export default function Marketplace() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");

  const categories = ["All", "Electronics", "Fashion", "Home", "Sports", "Books"];

  useEffect(() => {
    let q = query(collection(db, "listings"), orderBy("createdAt", "desc"));
    if (category !== "All") {
      q = query(collection(db, "listings"), where("category", "==", category), orderBy("createdAt", "desc"));
    }
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Listing[];
      setListings(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "listings");
    });

    return () => unsubscribe();
  }, [category]);

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Marketplace</h2>
          <Link to="/create-listing" className="bg-indigo-600 text-white flex items-center gap-2 py-2 px-4 rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100">
            <Plus className="w-4 h-4" />
            Sell Item
          </Link>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search for items..."
            className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                category === cat 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" 
                : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:gap-6">
          {listings.length === 0 ? (
            <div className="col-span-2 text-center py-20 text-gray-500">
              No items found in this category.
            </div>
          ) : (
            listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))
          )}
        </div>
      )}
    </div>
  );
}
