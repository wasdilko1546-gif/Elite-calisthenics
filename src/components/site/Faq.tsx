import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Do I need a gym to use Calisthenics Pro?",
    a: "No. A pull-up bar and a set of parallel bars are enough for every program — from your first pull-up to the front lever. Outdoor parks work perfectly.",
  },
  {
    q: "I can't do a single pull-up yet. Is this for me?",
    a: "Yes. Our First Pull-up program takes 96% of athletes from zero to their first clean rep within 8 weeks. The AI Coach adjusts intensity to your weekly performance.",
  },
  {
    q: "How is this different from a generic fitness app?",
    a: "Calisthenics Pro is built specifically for bodyweight strength on bars. Every program, exercise and progression is designed by elite calisthenics coaches — not repurposed gym content.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes, with one tap. Your trial is 14 days, no card required up front, and there are no hidden fees if you decide to pause or cancel later.",
  },
  {
    q: "Does it work offline?",
    a: "Workouts cache locally so you can train without signal. Everything syncs to your dashboard the moment you're back online.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
            FAQ
          </p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="text-gradient">Questions, answered.</span>
          </h2>
        </motion.div>

        <div className="mt-12">
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((item, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="overflow-hidden rounded-2xl border border-border bg-card px-5 data-[state=open]:border-border-strong"
              >
                <AccordionTrigger className="py-5 text-left text-base font-semibold hover:no-underline">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
