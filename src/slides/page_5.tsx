import { SlideConfig } from '../types';

export const page_5: SlideConfig = {
  title: "Conclusion",
  subtitle: "Thank You for Your Time",
  content: (
    <div className="text-center space-y-8">
      <p className="text-2xl italic">"The best way to predict the future is to invent it."</p>
      <div className="flex justify-center gap-12 pt-8">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-widest opacity-50 mb-1">GitHub</p>
          <p className="font-serif italic">github.com/Hizome</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-widest opacity-50 mb-1">Portfolio</p>
          <p className="font-serif italic">domain.com</p>
        </div>
      </div>
    </div>
  )
};
