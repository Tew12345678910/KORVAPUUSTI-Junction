'use client'

import { FileText, Book, TestTube, HelpCircle, LogOut } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";

interface SidebarProps {
  activeScreen: string;
}

export function Sidebar({ activeScreen }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { signOut } = useAuth();

  const menuItems = [
    { id: "audits", label: "Audits", icon: FileText, path: "/audits" },
    { id: "regulations", label: "Regulations", icon: Book, path: "/regulations" },
    { id: "test-bench", label: "Test Bench", icon: TestTube, path: "/test-bench" },
    { id: "help", label: "Help", icon: HelpCircle, path: "/help" },
  ];

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="w-64 bg-[#0F172A] h-screen flex flex-col text-white">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-white mb-2">Part-145 Audit Copilot</h1>
        <Badge variant="secondary" className="bg-white/10 text-white border-0">
          Beta
        </Badge>
      </div>
      
      <nav className="flex-1 p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id || pathname === item.path;
          
          return (
            <button
              key={item.id}
              onClick={() => router.push(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                isActive
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <Button
          onClick={handleSignOut}
          variant="ghost"
          className="w-full justify-start text-white/70 hover:text-white hover:bg-white/5"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
