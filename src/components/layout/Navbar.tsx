import { Link, useLocation } from "react-router-dom";
import { Home, ShoppingBag, MessageSquare, User, PlusCircle } from "lucide-react";

export default function Navbar() {
  const location = useLocation();

  const links = [
    { path: "/", icon: Home, label: "Feed" },
    { path: "/marketplace", icon: ShoppingBag, label: "Shop" },
    { path: "/create-post", icon: PlusCircle, label: "Post", mobileOnly: false },
    { path: "/chat", icon: MessageSquare, label: "Chat" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <nav className="fixed top-0 md:top-auto md:bottom-auto w-full bg-white/80 backdrop-blur-md border-b md:border-t-0 md:border-b border-gray-200 z-50">
      {/* Desktop Navbar */}
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-indigo-600">SocialMarket</Link>
        <div className="hidden md:flex gap-8">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                location.pathname === link.path ? "text-indigo-600" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <link.icon className="w-5 h-5" />
              {link.label}
            </Link>
          ))}
        </div>
        <div className="md:hidden">
          {/* Mobile top can have notifications or search */}
        </div>
      </div>

      {/* Mobile Bottom Navbar */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 flex justify-around items-center h-16 md:hidden">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
              location.pathname === link.path ? "text-indigo-600" : "text-gray-500"
            }`}
          >
            <link.icon className="w-6 h-6" />
            <span className="text-[10px] mt-1">{link.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
