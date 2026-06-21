import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function Cta() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[2.5rem] border border-border-strong p-10 sm:p-16 lg:p-20"
          style={{ background: "var(--gradient-hero)" }}
        >
          <div
            aria-hidden
            className="absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl opacity-40"
            style={{ background: "var(--accent)" }}
          />
          <div
            aria-hidden
            className="absolute -left-24 -bottom-24 h-72 w-72 rounded-full blur-3xl opacity-50"
            style={{ background: "var(--primary)" }}
          />

          <div className="relative mx-auto max-w-3xl text-center">
            <h2 className="text-4xl font-bold tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              <span className="text-gradient">Your first pull-up is</span>
              <br />
              <span className="text-gradient-primary">14 days away.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
              Join 120,000+ athletes training smarter on the bar. Free for 14 days,
              cancel anytime.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="#"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-7 py-4 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
              >
                Start free trial
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a
                href="#pricing"
                className="inline-flex items-center justify-center rounded-full border border-border-strong px-6 py-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                See pricing
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
