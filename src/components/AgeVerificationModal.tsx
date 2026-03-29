import { useEffect, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";

export function AgeVerificationModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const verified = localStorage.getItem("fan_site_age_verified");
    if (!verified) {
      setIsOpen(true);
      document.body.style.overflow = 'hidden';
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("fan_site_age_verified", "true");
    setIsOpen(false);
    document.body.style.overflow = '';
  };

  const handleDecline = () => {
    window.location.href = "https://www.google.com";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] bg-background/95 backdrop-blur-md flex items-center justify-center p-4 outline-none">
      <div className="bg-card border border-border rounded-3xl max-w-2xl w-full p-6 sm:p-12 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
        
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-primary" />
        
        <div className="text-center sm:text-left mb-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-foreground leading-tight font-display tracking-tight">
            Este site é para <span className="text-primary">maiores de 18 anos!</span>
          </h2>
        </div>

        <p className="text-muted-foreground text-sm sm:text-lg leading-relaxed mb-10 w-full sm:max-w-xl">
          Ao entrar neste website, reconheço que tenho <strong className="text-primary font-semibold mx-1">18 anos ou mais</strong> e
          concordo com os <strong className="text-primary font-semibold mx-1 cursor-pointer hover:underline">Termos de Serviço</strong>.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 w-full relative z-10">
           <div className="hidden sm:flex items-center gap-2 px-4 py-3 bg-muted/50 border border-border rounded-xl text-sm font-medium text-foreground cursor-pointer hover:bg-muted transition-colors">
              🇧🇷 Português <ChevronDown className="w-4 h-4 ml-2" />
           </div>
           
           <div className="flex w-full sm:w-auto flex-col sm:flex-row gap-3">
              <button 
                onClick={handleDecline}
                className="w-full sm:w-auto px-6 py-3 flex items-center justify-center gap-2 rounded-xl text-sm font-semibold text-foreground bg-muted hover:bg-muted/80 transition-colors border border-border"
              >
                <LogOut className="w-4 h-4" /> Sair
              </button>
              <button 
                onClick={handleAccept}
                className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-bold text-primary-foreground bg-primary hover:opacity-90 transition-all shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98]"
              >
                Eu tenho 18 anos ou mais
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}
