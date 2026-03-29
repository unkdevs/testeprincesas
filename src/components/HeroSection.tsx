import { motion } from "framer-motion";
import { ArrowRight, MonitorPlay, Users, Video, Star } from "lucide-react";
import heroBg from "@/assets/hero-bg.webp";

const stats = [
  { icon: Users, value: "10k+", label: "Membros Ativos" },
  { icon: Video, value: "500+", label: "Vídeos Exclusivos" },
  { icon: Star, value: "24h", label: "Novidades Diárias" },
];

const HeroSection = () => {
  return (
    <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img src={heroBg} alt="" className="w-full h-full object-cover opacity-40" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
      </div>

      <div className="relative z-10 container px-4 pt-24 pb-16 flex flex-col items-center text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 rounded-full px-5 py-2 mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-sm font-medium text-primary">Acesso Vitalício em Promoção</span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="font-display text-5xl md:text-7xl lg:text-8xl font-black uppercase leading-[0.95] mb-6"
        >
          ELEVE SUA<br />
          <span className="text-gradient-primary italic">EXPERIÊNCIA</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-lg md:text-xl text-muted-foreground max-w-xl mb-10"
        >
          O maior acervo de conteúdo exclusivo do Brasil com qualidade cinematográfica.
        </motion.p>

        {/* CTA */}
        <motion.a
          href="#planos"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.45 }}
          className="inline-flex items-center gap-3 bg-gradient-primary text-primary-foreground font-bold text-lg px-10 py-5 rounded-full glow-primary hover:scale-105 transition-transform"
        >
          <MonitorPlay className="w-5 h-5" />
          QUERO ACESSO PREMIUM
          <ArrowRight className="w-5 h-5" />
        </motion.a>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="grid grid-cols-3 gap-4 md:gap-12 mt-16 w-full max-w-2xl"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-2 bg-card/60 backdrop-blur-sm rounded-xl py-6 px-4 border border-border/50">
              <stat.icon className="w-5 h-5 text-primary mb-1" />
              <span className="font-display text-2xl md:text-3xl font-black text-foreground">{stat.value}</span>
              <span className="text-xs md:text-sm text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
