import { motion, useReducedMotion } from 'framer-motion';

export default function ScrollReveal({ children, className = '', delay = 0, as = 'div' }) {
  const reducedMotion = useReducedMotion();
  const Component = motion[as] || motion.div;
  return <Component
    className={className}
    initial={reducedMotion ? false : { opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.14 }}
    transition={reducedMotion ? { duration: 0 } : { duration: 0.48, delay, ease: 'easeOut' }}
  >{children}</Component>;
}
