import { Heart, MessageCircle, Share2, MoreHorizontal } from "lucide-react";
import { Post } from "../../types";
import { motion } from "motion/react";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <motion.article 
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
      whileHover={{ y: -2 }}
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img 
            src={post.authorPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.authorId}`} 
            alt={post.authorName}
            className="w-10 h-10 rounded-full border border-gray-100"
          />
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">{post.authorName}</h3>
            <p className="text-xs text-gray-500">
              {post.createdAt?.toDate?.() ? post.createdAt.toDate().toLocaleDateString() : "Just now"}
            </p>
          </div>
        </div>
        <button className="text-gray-400 hover:text-gray-600">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Image */}
      <div className="aspect-square bg-gray-100 relative group">
        <img 
          src={post.imageUrl} 
          alt="Post content" 
          className="w-full h-full object-cover"
        />
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center gap-4 mb-3">
          <button className="flex items-center gap-1.5 text-gray-700 hover:text-red-500 transition-colors">
            <Heart className="w-6 h-6" />
            <span className="text-sm font-medium">{post.likesCount}</span>
          </button>
          <button className="flex items-center gap-1.5 text-gray-700 hover:text-indigo-600 transition-colors">
            <MessageCircle className="w-6 h-6" />
            <span className="text-sm font-medium">{post.commentsCount}</span>
          </button>
          <button className="text-gray-700 hover:text-gray-900 ml-auto">
            <Share2 className="w-6 h-6" />
          </button>
        </div>

        {/* Caption */}
        <p className="text-gray-800 text-sm">
          <span className="font-bold mr-2">{post.authorName}</span>
          {post.caption}
        </p>
      </div>
    </motion.article>
  );
}
