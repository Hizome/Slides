import { SlideConfig } from '../types';
import { motion } from 'motion/react';
import { ArchitectureGraph } from '../components/ArchitectureGraph';

const ProductPoint = ({ title, description, imgSrc, index }: { title: string, description: string, imgSrc: string, index: number }) => (
  <motion.div 
    initial={{ opacity: 0, x: -20 }}
    whileInView={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.2, duration: 0.5 }}
    viewport={{ once: true }}
    className="flex flex-col md:flex-row gap-6 items-center md:items-start group"
  >
    <div className="w-full md:w-48 h-32 shrink-0 overflow-hidden border border-ink/10 bg-sepia/5 rounded-sm">
      <img 
        src={imgSrc} 
        alt={title} 
        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
        referrerPolicy="no-referrer"
      />
    </div>
    <div className="flex-1 space-y-2">
      <h3 className="text-xl font-serif italic">{title}</h3>
      <p className="text-sm opacity-70 leading-relaxed">
        {description}
      </p>
    </div>
  </motion.div>
);

export const page_9: SlideConfig = {
  title: "3Dchess",
  subtitle: "A 3dchess game on web",
  content: (
    <>
      <div className="space-y-10 py-4">
        <ProductPoint 
          index={0}
          title="3D Asset Pipeline"
          description="3dchess uses GLB board and piece models, then improves heavy asset delivery with Draco-based decoding, shared model caching, and an optimized loading flow built for real-time web rendering."
          imgSrc="/3d.png"
        />
        <ProductPoint 
          index={1}
          title="Move Highlight Feedback"
          description="Selecting a piece immediately reveals animated legal-move highlights and hover states, then transitions into smooth piece motion after confirmation, making every move readable and responsive."
          imgSrc="/move_highlight.png"
        />
        <ProductPoint 
          index={2}
          title="Move History Window"
          description="A persistent side panel records the game as chess notation, grouping white and black turns into clear rows while supporting undo and restart, so players can always review the full sequence."
          imgSrc="/w2.png"
        />
      </div>
      <div className="pt-2">
        <div className="h-px w-full bg-ink/5"></div>
      </div>
      <div className="space-y-6 w-full pt-10">
        <p className="text-base opacity-80">
          3dchess is structured as a shared Vue application shell that switches between Chess, Xiangqi, and Go scenes, while keeping rendering, interaction, rule engines, and 3D asset loading separated into clear layers for easier expansion and maintenance.
        </p>
        <ArchitectureGraph />
      </div>
    </>
  )
};
