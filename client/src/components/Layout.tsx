import { ReactNode } from "react";
import { useLocation, Link } from "wouter";
import { Home, History, Leaf } from "lucide-react";
import { motion } from "framer-motion";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Scan" },
    { path: "/history", icon: History, label: "History" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto relative shadow-2xl overflow-hidden">
      {/* Top Header */}
      <header className="px-6 py-5 flex items-center justify-center bg-white/50 backdrop-blur-md sticky top-0 z-20 border-b border-border/50">
        <div className="flex items-center gap-2 text-primary">
          <Leaf className="w-6 h-6 fill-primary/20" />
          <h1 className="text-xl font-bold font-display text-foreground tracking-wide">
            CropCare <span className="text-primary font-malayalam">സഹായി</span>
          </h1>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-24 scroll-smooth">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full max-w-md glass-nav z-50 px-6 py-4 pb-safe">
        <ul className="flex items-center justify-around">
          {navItems.map((item) => {
            const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
            const Icon = item.icon;
            
            return (
              <li key={item.path} className="relative">
                <Link 
                  href={item.path} 
                  className={`flex flex-col items-center gap-1.5 p-2 transition-colors duration-300 ${
                    isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <div className="relative">
                    <Icon className={`w-6 h-6 transition-all duration-300 ${isActive ? "scale-110" : "scale-100"}`} />
                    {isActive && (
                      <motion.div 
                        layoutId="nav-indicator"
                        className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </div>
                  <span className="text-xs font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
