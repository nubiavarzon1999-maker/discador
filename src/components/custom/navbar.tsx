"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Users, History, Settings, BarChart3 } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Dashboard", icon: BarChart3 },
    { href: "/contacts", label: "Contatos", icon: Users },
    { href: "/calls", label: "Chamadas", icon: History },
    { href: "/settings", label: "Configurações", icon: Settings },
  ];

  return (
    <nav className="bg-gradient-to-r from-blue-900 to-blue-800 border-b border-blue-700 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 backdrop-blur-sm p-2 rounded-lg">
              <Phone className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Discador Pro</h1>
              <p className="text-xs text-blue-200">Sistema de Discagem Profissional</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex space-x-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`
                    flex items-center space-x-2 px-4 py-2 rounded-lg
                    transition-all duration-200 text-sm font-medium
                    ${isActive 
                      ? 'bg-white/20 text-white shadow-lg' 
                      : 'text-blue-100 hover:bg-white/10 hover:text-white'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
