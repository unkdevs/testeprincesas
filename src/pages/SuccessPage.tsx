import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { CheckCircle2, Loader2, Key } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const SuccessPage = () => {
  const { user, upgradeUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    // Se ele já tá logado, o pagamento é confirmado e damos VIP
    if (!user.hasPaid && upgradeUser) {
      const planQuery = searchParams.get("plan");
      let planName = "Vitalício";
      if (planQuery === "mensal") planName = "Mensal";
      if (planQuery === "trimestral") planName = "Trimestral";
      if (planQuery === "vitalicio") planName = "Vitalício";

      upgradeUser(user.email, planName);
    }
    
    // Mostra o aviso e joga de volta pro Dashboard após 4s
    const timer = setTimeout(() => {
      navigate("/dashboard");
    }, 4000);

    return () => clearTimeout(timer);
  }, [user, upgradeUser, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4 pt-24">
        <div className="max-w-md w-full bg-card border border-border rounded-3xl p-8 sm:p-10 text-center shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-primary" />
          
          {!user ? (
             <>
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <Key className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold font-display mb-3">Quase lá! 🎉</h2>
                <p className="text-muted-foreground mb-8">
                  Nós vimos que você efetuou o pagamento, mas você não está logado na sua conta. 
                  Por favor, crie uma conta ou faça login para a gente liberar seu VIP automático!
                </p>
                <Link to="/" className="inline-block bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-full hover:opacity-90 transition-opacity w-full">
                  Fazer Login e Ativar Acesso
                </Link>
             </>
          ) : (
             <>
                <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 ring-8 ring-green-500/5">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold font-display mb-3 text-foreground">Acesso VIP Liberado!</h2>
                <p className="text-muted-foreground mb-8">
                  Seu pagamento foi processado com sucesso. Bem-vindo(a) ao clube de membros exclusivos!
                </p>
                <div className="flex items-center justify-center gap-3 text-sm font-medium text-muted-foreground bg-muted/50 p-4 rounded-xl">
                   <Loader2 className="w-4 h-4 animate-spin text-primary" /> Redirecionando aos Bate-papos...
                </div>
             </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SuccessPage;
