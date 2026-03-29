import { motion } from "framer-motion";
import { Shield, Zap, MonitorPlay } from "lucide-react";

const benefits = [
  {
    icon: Shield,
    title: "Privacidade Total",
    description: "Seus dados estão protegidos com criptografia de ponta a ponta e total anonimato.",
  },
  {
    icon: Zap,
    title: "Acesso Instantâneo",
    description: "Nada de espera. Assine agora e tenha acesso imediato a todo o conteúdo premium.",
  },
  {
    icon: MonitorPlay,
    title: "Qualidade 4K",
    description: "Assista a todos os vídeos na melhor qualidade disponível do mercado.",
  },
];

const BenefitsSection = () => {
  return (
    <section className="py-20 md:py-28 bg-card/50">
      <div className="container px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-sm font-semibold uppercase tracking-widest text-primary">Vantagens Princesas</span>
          <h2 className="font-display text-3xl md:text-5xl font-black uppercase mt-3">
            POR QUE SER <span className="text-gradient-primary">PREMIUM?</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {benefits.map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="bg-card border border-border rounded-2xl p-8 text-center hover:border-primary/50 transition-colors group"
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary/20 transition-colors">
                <b.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-xl font-bold text-foreground mb-3">{b.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{b.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
