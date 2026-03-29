import { SlideConfig } from '../types';

// Template for a "First Impression" / Project Showcase slide.
// 1. Copy this file and rename it to page_6.tsx (or the next number).
// 2. Change the export name to match the file (e.g., page_6).
// 3. Update the title, subtitle, and replace the image URL.
// 4. Import and add it to the slides array in src/App.tsx.

export const page_template_showcase: SlideConfig = {
  title: "Project Name: The First Impression",
  subtitle: "A brief, impactful tagline for the project",
  content: (
    <div className="w-full max-w-4xl mx-auto mt-4">
      <div className="relative aspect-video w-full overflow-hidden border border-ink/20 rounded-sm shadow-2xl group bg-ink/5">
        {/* Placeholder Image - Replace src with your actual project screenshot */}
        <img 
          src="https://picsum.photos/seed/architecture/1920/1080" 
          alt="Project Showcase" 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-90 group-hover:opacity-100"
          referrerPolicy="no-referrer"
        />
        {/* Optional overlay for a classic, slightly muted effect */}
        <div className="absolute inset-0 bg-ink/10 mix-blend-overlay pointer-events-none transition-opacity duration-1000 group-hover:opacity-0"></div>
      </div>
      
      {/* Optional metadata footer below the image */}
      <div className="mt-6 flex justify-between items-center text-xs font-mono opacity-50 uppercase tracking-widest">
        <span>// Year: MMXXV</span>
        <span>Tech: React • TypeScript • Tailwind</span>
      </div>
    </div>
  )
};
