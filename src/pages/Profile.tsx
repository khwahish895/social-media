import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { UserProfile, Post, Listing } from "../types";
import PostCard from "../components/feed/PostCard";
import ListingCard from "../components/marketplace/ListingCard";
import { Settings, Grid, ShoppingBag, Edit3 } from "lucide-react";
import { motion } from "motion/react";

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [tab, setTab] = useState<"posts" | "listings">("posts");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const userId = auth.currentUser.uid;

    // Fetch Profile
    const unsubProfile = onSnapshot(query(collection(db, "users"), where("uid", "==", userId)), (snap) => {
      if (!snap.empty) setProfile(snap.docs[0].data() as UserProfile);
    });

    // Fetch Posts
    const unsubPosts = onSnapshot(query(collection(db, "posts"), where("authorId", "==", userId)), (snap) => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Post[]);
    });

    // Fetch Listings
    const unsubListings = onSnapshot(query(collection(db, "listings"), where("vendorId", "==", userId)), (snap) => {
      setListings(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Listing[]);
      setLoading(false);
    });

    return () => {
      unsubProfile();
      unsubPosts();
      unsubListings();
    };
  }, []);

  if (!profile) return <div className="animate-pulse flex flex-col items-center pt-10 gap-4">
    <div className="w-24 h-24 bg-gray-200 rounded-full" />
    <div className="w-32 h-6 bg-gray-200 rounded" />
  </div>;

  return (
    <div className="max-w-4xl mx-auto px-4 pb-20">
      {/* Header */}
      <div className="flex flex-col items-center pt-6 pb-10 border-b border-gray-100">
        <div className="relative group">
          <img 
            src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`} 
            alt={profile.displayName}
            className="w-28 h-28 rounded-full border-4 border-white shadow-xl mb-4 object-cover"
          />
          <button className="absolute bottom-4 right-0 bg-white p-2 rounded-full shadow-lg border border-gray-100 hover:bg-gray-50 opacity-0 group-hover:opacity-100 transition-opacity">
            <Edit3 className="w-4 h-4 text-indigo-600" />
          </button>
        </div>
        <h2 className="text-2xl font-bold text-gray-900">{profile.displayName}</h2>
        <p className="text-gray-500 text-sm mb-4">{profile.email}</p>
        <p className="text-center text-gray-600 text-sm max-w-sm px-4">
          {profile.bio || "No bio yet. Click edit to tell the world about yourself!"}
        </p>
        
        <div className="flex gap-8 mt-8">
          <div className="text-center">
            <p className="font-bold text-gray-900">{posts.length}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Posts</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-gray-900">{listings.length}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Items</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-gray-900">0</p>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Followers</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button 
          onClick={() => setTab("posts")}
          className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-colors border-b-2 ${
            tab === "posts" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          <Grid className="w-4 h-4" />
          POSTS
        </button>
        <button 
          onClick={() => setTab("listings")}
          className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-colors border-b-2 ${
            tab === "listings" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          SHOP
        </button>
      </div>

      {/* Content */}
      <motion.div 
        key={tab}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={tab === "posts" ? "grid grid-cols-1 gap-6" : "grid grid-cols-2 gap-4"}
      >
        {tab === "posts" ? (
          posts.length === 0 ? (
            <div className="col-span-full py-10 text-center text-gray-500">No posts yet</div>
          ) : (
            posts.map(post => <PostCard key={post.id} post={post} />)
          )
        ) : (
          listings.length === 0 ? (
            <div className="col-span-full py-10 text-center text-gray-500">No items for sale</div>
          ) : (
            listings.map(listing => <ListingCard key={listing.id} listing={listing} />)
          )
        )}
      </motion.div>
    </div>
  );
}
