import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { useNavigate } from "react-router-dom";
import { Image, Send, Wand2, Loader2 } from "lucide-react";
import { GoogleGenAI } from "@google/genai";

export default function CreatePost() {
  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const navigate = useNavigate();

  const ai = new GoogleGenAI({ apiKey: (process.env as any).GEMINI_API_KEY });

  const suggestCaption = async () => {
    if (!imageUrl) return;
    setAiLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Write a short, engaging social media caption for a post with this image URL: ${imageUrl}. Only return the caption text.`,
      });
      setCaption(response.text || "");
    } catch (error) {
      console.error("AI suggestion error:", error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !imageUrl) return;

    setLoading(true);
    try {
      await addDoc(collection(db, "posts"), {
        authorId: auth.currentUser.uid,
        authorName: auth.currentUser.displayName,
        authorPhoto: auth.currentUser.photoURL,
        imageUrl,
        caption,
        likesCount: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
      });
      navigate("/");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "posts");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto pb-20">
      <h2 className="text-2xl font-bold mb-6">Create New Post</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Image URL</label>
            <div className="relative">
              <Image className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input 
                type="url" 
                required
                placeholder="Paste image URL here..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          {imageUrl && (
            <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
              <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-gray-700">Caption</label>
              <button 
                type="button"
                onClick={suggestCaption}
                disabled={!imageUrl || aiLoading}
                className="text-xs flex items-center gap-1.5 text-indigo-600 font-bold hover:text-indigo-700 disabled:opacity-50"
              >
                {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                Magic Suggest
              </button>
            </div>
            <textarea 
              rows={4}
              placeholder="Write a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !imageUrl}
          className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          Share Post
        </button>
      </form>
    </div>
  );
}
