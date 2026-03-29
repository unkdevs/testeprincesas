import { motion } from "framer-motion";
import { useStarModels } from "@/hooks/useStarModels";

// Local fallback images for initial models
import esterMuniz from "@/assets/ester-muniz.jpg";
import mariAvila from "@/assets/mari-avila.jpg";
import mcMirella from "@/assets/mc-mirella.png";
import kerolayChaves from "@/assets/kerolay-chaves.webp";
import amiichan from "@/assets/amiichan.png";
import kinechan from "@/assets/kinechan.jpg";

const LOCAL_FALLBACK_MODELS = [
  { id: "local-1", name: "Ester Muniz", image_url: esterMuniz },
  { id: "local-2", name: "Mari Ávila", image_url: mariAvila },
  { id: "local-3", name: "Mc Mirella", image_url: mcMirella },
  { id: "local-4", name: "Kerolay Chaves", image_url: kerolayChaves },
  { id: "local-5", name: "Amiichan", image_url: amiichan },
  { id: "local-6", name: "Kinechan", image_url: kinechan },
];

const ModelsSection = () => {
  const { data: dbModels = [], isLoading } = useStarModels();

  // Use DB models if any exist, otherwise show local fallback
  const starModels = dbModels.length > 0 ? dbModels : LOCAL_FALLBACK_MODELS;

  if (isLoading) return null;

  return (
    <section id="modelos" className="py-20 md:py-28">
      <div className="container px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-sm font-semibold uppercase tracking-widest text-primary">Estrelas em Destaque</span>
          <h2 className="font-display text-3xl md:text-5xl font-black uppercase mt-3">
            CONHEÇA NOSSAS <span className="text-gradient-primary">ESTRELAS</span>
          </h2>
          <p className="text-muted-foreground mt-4 max-w-lg mx-auto">
            Conheça as modelos que dominam o nosso conteúdo exclusivo e assista seus vídeos agora.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto">
          {starModels.map((model, i) => (
            <motion.div
              key={model.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative rounded-xl overflow-hidden cursor-pointer aspect-[3/4]"
            >
              <img
                src={model.image_url}
                alt={model.name}
                loading="lazy"
                width={640}
                height={800}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-70 group-hover:opacity-90 transition-opacity" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="font-display text-lg font-bold text-foreground">{model.name}</h3>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ModelsSection;
