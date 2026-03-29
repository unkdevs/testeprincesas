import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthModal } from "@/components/AuthModal";

const plans = [
  {
    name: "Mensal",
    price: "R$ 9,90",
    period: "/mês",
    features: ["Acesso a todo conteúdo", "Qualidade HD", "Novidades semanais", "Suporte por e-mail"],
    featured: false,
    link: "/success?plan=mensal",
  },
  {
    name: "Vitalício",
    price: "R$ 19,90",
    period: "/único",
    features: ["Acesso vitalício", "Qualidade 4K", "Novidades diárias", "Suporte prioritário", "Conteúdo antecipado", "Downloads ilimitados"],
    featured: true,
    link: "https://syncpagamentoseguro.com/checkout/a1690785-d914-42a2-89b2-260c7e4bed18+a16907c2-dd64-4798-860e-eb371097fefc",
  },
  {
    name: "Trimestral",
    price: "R$ 15,90",
    period: "/trimestre",
    features: ["Acesso a todo conteúdo", "Qualidade Full HD", "Novidades diárias", "Suporte prioritário"],
    featured: false,
    link: "/success?plan=trimestral",
  },
];

const PricingSection = () => {
  const { user } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [pendingLink, setPendingLink] = useState<string | null>(null);

  useEffect(() => {
    // Se o usuário logou/criou conta e tinha um link pendente, enviamos pro checkout
    if (user && pendingLink) {
       window.open(pendingLink, "_blank");
       setPendingLink(null);
       setAuthOpen(false);
    }
  }, [user, pendingLink]);

  return (
    <section id="planos" className="py-20 md:py-28">
      <div className="container px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-sm font-semibold uppercase tracking-widest text-primary">Planos</span>
          <h2 className="font-display text-3xl md:text-5xl font-black uppercase mt-3">
            ESCOLHA SEU <span className="text-gradient-primary">PLANO</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto items-start">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className={`relative rounded-2xl p-8 border ${
                plan.featured
                  ? "bg-gradient-primary border-transparent scale-105 glow-primary"
                  : "bg-card border-border hover:border-primary/40 transition-colors"
              }`}
            >
              {plan.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-foreground text-background text-xs font-bold px-4 py-1 rounded-full uppercase">
                  Mais Popular
                </span>
              )}
              <h3 className={`font-display text-xl font-bold mb-1 ${plan.featured ? "text-primary-foreground" : "text-foreground"}`}>
                {plan.name}
              </h3>
              <div className="flex items-baseline gap-1 mb-6 flex-wrap sm:flex-nowrap">
                <span className={`font-display text-4xl font-black whitespace-nowrap ${plan.featured ? "text-primary-foreground" : "text-foreground"}`}>
                  {plan.price}
                </span>
                <span className={`text-sm whitespace-nowrap ${plan.featured ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                  {plan.period}
                </span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className={`flex items-center gap-2 text-sm ${plan.featured ? "text-primary-foreground/90" : "text-muted-foreground"}`}>
                    <Check className="w-4 h-4 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href={plan.link || "#"}
                onClick={(e) => {
                   if (plan.link && plan.link !== "#" && !user) {
                     e.preventDefault();
                     setPendingLink(plan.link);
                     setAuthOpen(true);
                   }
                }}
                target={plan.link && plan.link.startsWith("http") ? "_blank" : "_self"}
                rel={plan.link && plan.link.startsWith("http") ? "noopener noreferrer" : undefined}
                className={`w-full flex items-center justify-center gap-2 font-semibold py-3 rounded-full transition-all ${
                  plan.featured
                    ? "bg-foreground text-background hover:opacity-90"
                    : "bg-gradient-primary text-primary-foreground hover:opacity-90"
                }`}
              >
                Assinar Agora
                <ArrowRight className="w-4 h-4" />
              </a>
            </motion.div>
          ))}
        </div>
      </div>
      <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setPendingLink(null); }} />
    </section>
  );
};

export default PricingSection;
