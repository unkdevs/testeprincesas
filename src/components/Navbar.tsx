import { useState } from "react";
import { Menu, X } from "lucide-react";
import logo from "@/assets/logo.png";
import { motion, AnimatePresence } from "framer-motion";
import { AuthModal } from "./AuthModal";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";

const navLinks = [
  { label: "DISCORD", href: "https://discord.gg/princesas", external: true },
  { label: "MODELOS", href: "#modelos" },
  { label: "VÍDEOS", href: "/galeria-videos" },
  { label: "PLANOS", href: "#planos" },
  { label: "FAQ", href: "#faq" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="container flex items-center justify-between h-16 px-4 md:px-8">
        <a href="#" className="flex items-center gap-2">
          <img src={logo} alt="Princesas" className="w-8 h-8 rounded-full object-cover" />
          <span className="font-display text-xl font-bold text-foreground">Princesas</span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...((link as any).external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              {user.isAdmin && (
                <Link to="/admin" className="text-sm font-bold text-primary hover:text-primary/80 transition-colors">
                  Painel Admin
                </Link>
              )}
              <Link to="/dashboard" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                Meu Painel
              </Link>
              <button gap-4 onClick={() => logout()} className="text-sm font-medium text-muted-foreground hover:text-destructive transition-colors cursor-pointer">
                Sair
              </button>
            </>
          ) : (
            <button onClick={() => setAuthOpen(true)} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              Login
            </button>
          )}
          <a
            href="#planos"
            className="bg-gradient-primary text-primary-foreground text-sm font-semibold px-5 py-2 rounded-full hover:opacity-90 transition-opacity"
          >
            Assinar Agora
          </a>
        </div>

        <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background border-b border-border"
          >
            <div className="flex flex-col gap-4 p-6">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...((link as any).external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {link.label}
                </a>
              ))}
              {user ? (
                <>
                  {user.isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setOpen(false)}
                      className="text-left text-sm font-bold text-primary hover:text-primary/80 transition-colors"
                    >
                      Painel Admin
                    </Link>
                  )}
                  <Link
                    to="/dashboard"
                    onClick={() => setOpen(false)}
                    className="text-left text-sm font-medium text-foreground hover:text-primary transition-colors"
                  >
                    Meu Painel
                  </Link>
                  <button
                    onClick={() => {
                      setOpen(false);
                      logout();
                    }}
                    className="text-left text-sm font-medium text-muted-foreground hover:text-destructive transition-colors"
                  >
                    Sair
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setOpen(false);
                    setAuthOpen(true);
                  }}
                  className="text-left text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Login
                </button>
              )}
              <a
                href="#planos"
                onClick={() => setOpen(false)}
                className="bg-gradient-primary text-primary-foreground text-sm font-semibold px-5 py-2.5 rounded-full text-center hover:opacity-90 transition-opacity"
              >
                Assinar Agora
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </nav>
  );
};

export default Navbar;
