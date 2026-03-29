import { SlideConfig } from '../types';

// Template for a new slide.
// 1. Copy this file and rename it to page_6.tsx (or the next number).
// 2. Change the export name to match the file (e.g., page_6).
// 3. Update the title, subtitle, and content.
// 4. Import and add it to the slides array in src/App.tsx.

export const page_template: SlideConfig = {
  title: "New Slide Title",
  subtitle: "Optional Subtitle Here",
  content: (
    <div className="max-w-2xl space-y-6 text-lg">
      <p>
        This is a template slide. Replace this content with your own text, images, or code snippets.
      </p>
      <div className="p-6 bg-sepia/30 border border-ink/10 rounded-sm">
        <p className="italic font-serif opacity-80">
          "A placeholder quote to inspire your next great idea."
        </p>
      </div>
    </div>
  )
};
