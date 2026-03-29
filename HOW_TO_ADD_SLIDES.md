# How to Add a New Slide

This presentation is built with React and Tailwind CSS. Each slide is separated into its own file for easy management.

## Step-by-Step Guide

1. **Choose and Duplicate a Template:**
   Go to the `src/slides/` directory and copy one of the templates:
   - `page_template.tsx` (for standard text/code slides)
   - `page_template_showcase.tsx` (for "first impression" image/project showcase slides)
   
   Rename the new file to the next logical number, for example, `page_6.tsx`.

2. **Edit the New Slide:**
   Open `page_6.tsx` and update the exported variable name, title, subtitle, and content:
   ```tsx
   import { SlideConfig } from '../types';

   export const page_6: SlideConfig = {
     title: "My New Topic",
     subtitle: "Exploring new ideas",
     content: (
       <div>Your content goes here...</div>
     )
   };
   ```

3. **Register the Slide in App.tsx:**
   Open `src/App.tsx`.
   - Import your new slide at the top:
     ```tsx
     import { page_6 } from './slides/page_6';
     ```
   - Add it to the `slides` array:
     ```tsx
     const slides: SlideData[] = [
       { id: 0, ...page_1 },
       { id: 1, ...page_2 },
       { id: 2, ...page_3 },
       { id: 3, ...page_4 },
       { id: 4, ...page_5 },
       { id: 5, ...page_6 }, // <-- Added here
     ];
     ```

4. **Done!**
   The sidebar and navigation will automatically update to include your new slide.
