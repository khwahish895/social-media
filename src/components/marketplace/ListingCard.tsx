import { Listing } from "../../types";
import { motion } from "motion/react";
import { ShoppingCart, MessageCircle } from "lucide-react";
import { auth, db, handleFirestoreError, OperationType } from "../../lib/firebase";
import { collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const navigate = useNavigate();

  const handleMessageSeller = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!auth.currentUser) return;
    if (auth.currentUser.uid === listing.vendorId) {
      alert("You cannot message yourself!");
      return;
    }

    try {
      // Check if chat already exists
      const chatsRef = collection(db, "chats");
      const q = query(chatsRef, where("participants", "array-contains", auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      
      let existingChat = null;
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.participants.includes(listing.vendorId)) {
          existingChat = { id: doc.id, ...data };
        }
      });

      if (existingChat) {
        navigate("/chat");
      } else {
        const newChat = await addDoc(chatsRef, {
          participants: [auth.currentUser.uid, listing.vendorId],
          lastMessage: `Hi, I'm interested in your: ${listing.title}`,
          updatedAt: serverTimestamp(),
        });
        
        await addDoc(collection(db, "chats", newChat.id, "messages"), {
          senderId: auth.currentUser.uid,
          text: `Hi, I'm interested in your: ${listing.title}`,
          createdAt: serverTimestamp(),
        });

        navigate("/chat");
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "chats");
    }
  };

  return (
    <motion.div 
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group flex flex-col cursor-pointer"
      whileHover={{ y: -4, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
    >
      <div className="aspect-[4/5] relative overflow-hidden bg-gray-50">
        <img 
          src={listing.imageUrl} 
          alt={listing.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {listing.status === 'sold' && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-black px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Sold Out</span>
          </div>
        )}
      </div>

      <div className="p-3 md:p-4 flex-grow flex flex-col">
        <div className="mb-1">
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide bg-indigo-50 px-2 py-0.5 rounded-md">
            {listing.category}
          </span>
        </div>
        <h3 className="font-bold text-gray-900 text-sm md:text-base line-clamp-1 mb-1">{listing.title}</h3>
        <p className="text-lg font-black text-gray-900 mb-3">${listing.price}</p>
        
        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-5 h-5 rounded-full bg-gray-200 flex-shrink-0" />
            <span className="text-[10px] text-gray-500 truncate">by {listing.vendorName}</span>
          </div>
          <button 
            onClick={handleMessageSeller}
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors text-[10px] font-bold uppercase tracking-wider"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Chat
          </button>
        </div>
      </div>
    </motion.div>
  );
}
