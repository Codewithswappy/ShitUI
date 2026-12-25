'use client';

import { motion } from 'motion/react';
import { Link } from 'next-view-transitions';
import { DuoArrowRight } from '@/app/shared/DuoIcons';
import { FEEDBACK_WALL, PremiumTweetCard } from '@/app/(pages)/testimonials/PremiumTweetCard';

export function Testimonials() {
  const col1 = FEEDBACK_WALL.filter((_, i) => i % 2 === 0);
  const col2 = FEEDBACK_WALL.filter((_, i) => i % 2 === 1);

  // Duplicate for seamless 50% infinite vertical loop
  const dupCol1 = [...col1, ...col1];
  const dupCol2 = [...col2, ...col2];

  return (
    <section className="relative z-10 w-full overflow-hidden py-16 transition-colors duration-500 sm:py-24">
      <div className="mx-auto w-full max-w-[1700px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Side: Center Text */}
          <div className="flex flex-col justify-center pr-0 lg:col-span-5 lg:pr-6">
            <h2 className="text-foreground mb-4 text-xl leading-[1.08] font-medium tracking-tighter sm:text-2xl md:text-3xl lg:text-4xl">
              They loved RareUI. <br />
              Now it&apos;s ShitUI.
            </h2>
            <p className="sm:text-md text-muted-foreground max-w-md text-sm leading-relaxed tracking-tight">
              Real feedback from our RareUI era. We changed the name to ShitUI, but the obsession
              with craft stayed the same.
            </p>
          </div>

          {/* Right Side: Vertical Marquee Masonry Grid with Smooth Vanish Vignette */}
          <div className="relative h-[560px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.02)_2%,rgba(0,0,0,0.1)_6%,rgba(0,0,0,0.35)_12%,rgba(0,0,0,0.75)_18%,black_25%,black_75%,rgba(0,0,0,0.75)_82%,rgba(0,0,0,0.35)_88%,rgba(0,0,0,0.1)_94%,rgba(0,0,0,0.02)_98%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.02)_2%,rgba(0,0,0,0.1)_6%,rgba(0,0,0,0.35)_12%,rgba(0,0,0,0.75)_18%,black_25%,black_75%,rgba(0,0,0,0.75)_82%,rgba(0,0,0,0.35)_88%,rgba(0,0,0,0.1)_94%,rgba(0,0,0,0.02)_98%,transparent_100%)] sm:h-[650px] lg:col-span-7">
            {/* Top Soft Blur Vanish Vignette */}
            <div className="from-background via-background/80 pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b to-transparent [mask-image:linear-gradient(to_bottom,black_30%,transparent)] backdrop-blur-[2.5px] [-webkit-mask-image:linear-gradient(to_bottom,black_30%,transparent)]" />

            {/* Bottom Soft Blur Vanish Vignette */}
            <div className="from-background via-background/80 pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t to-transparent [mask-image:linear-gradient(to_top,black_30%,transparent)] backdrop-blur-[2.5px] [-webkit-mask-image:linear-gradient(to_top,black_30%,transparent)]" />

            <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
              {/* Column 1 - Scrolling UP with Hardware-Accelerated 60/120fps Transform */}
              <motion.div
                animate={{ y: ['0%', '-50%'] }}
                transition={{
                  duration: 30,
                  ease: 'linear',
                  repeat: Infinity,
                  repeatType: 'loop',
                }}
                style={{ willChange: 'transform' }}
                className="flex transform-gpu flex-col gap-4 will-change-transform select-none sm:gap-6"
              >
                {dupCol1.map((item, i) => (
                  <PremiumTweetCard key={`col1-${item.id}-${i}`} item={item} />
                ))}
              </motion.div>

              {/* Column 2 - Scrolling DOWN with Hardware-Accelerated 60/120fps Transform */}
              <motion.div
                animate={{ y: ['-50%', '0%'] }}
                transition={{
                  duration: 34,
                  ease: 'linear',
                  repeat: Infinity,
                  repeatType: 'loop',
                }}
                style={{ willChange: 'transform' }}
                className="hidden transform-gpu flex-col gap-4 will-change-transform select-none sm:flex sm:gap-6"
              >
                {dupCol2.map((item, i) => (
                  <PremiumTweetCard key={`col2-${item.id}-${i}`} item={item} />
                ))}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Bottom Centered: View all testimonials button */}
        <div className="mt-10 flex items-center justify-center sm:mt-14">
          <Link
            href="/testimonials"
            className="group shadow-pill-glow inline-flex items-center gap-2 rounded-full bg-[#3f80ff] px-5 py-2.5 text-xs font-semibold text-white transition-all active:scale-98 sm:text-sm"
          >
            <span>View all testimonials</span>
            <DuoArrowRight className="h-3.5 w-3.5 text-white transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
