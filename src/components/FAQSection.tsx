import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Como recebo meu acesso após o pagamento?",
    a: "O acesso é liberado instantaneamente após a confirmação do pagamento. Você receberá um e-mail com seus dados de login.",
  },
  {
    q: "O pagamento é realmente único?",
    a: "Sim! No plano vitalício, você paga apenas uma vez e tem acesso para sempre, sem cobranças recorrentes.",
  },
  {
    q: "Posso acessar de qualquer dispositivo?",
    a: "Sim, nossa plataforma é totalmente responsiva e funciona em computadores, tablets e smartphones.",
  },
];

const FAQSection = () => {
  return (
    <section id="faq" className="py-20 md:py-28 bg-card/50">
      <div className="container px-4 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-display text-3xl md:text-5xl font-black uppercase">
            DÚVIDAS <span className="text-gradient-primary">FREQUENTES</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="bg-card border border-border rounded-xl px-6 data-[state=open]:border-primary/40"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:no-underline py-5">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQSection;
