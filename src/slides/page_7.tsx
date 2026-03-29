import { SlideConfig } from '../types';

export const page_7: SlideConfig = {
  title: "About Me",
  subtitle: "Let's build something great together",
  content: (
    <div className="flex flex-col md:flex-row gap-12 items-center md:items-start mt-8">
      {/* Avatar */}
      <div className="w-48 h-48 md:w-64 md:h-64 shrink-0 rounded-full overflow-hidden border border-ink/20 shadow-2xl group">
        <img 
          src="/ava.png" 
          alt="Harry Deng" 
          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000"
        />
      </div>
      
      {/* Info */}
      <div className="flex-1 space-y-6 text-center md:text-left">
        <div>
          <h2 className="text-3xl font-serif mb-1">Harry Deng</h2>
          <p className="text-sm font-mono opacity-60 uppercase tracking-widest">Software Engineer</p>
        </div>
        
        <div className="h-px w-full max-w-xs mx-auto md:mx-0 bg-ink/10"></div>

        <p className="text-lg opacity-80 leading-relaxed max-w-xl">
          I am a software engineer focused on building interactive products across both frontend and backend systems. My core frontend stack is React and Vue 3, and on the backend I work primarily with Python while also using Rust and Zig for systems-oriented tooling and performance-focused development.
        </p>
        
        <div className="space-y-3 font-mono text-sm opacity-80 pt-4">
          <p className="flex items-center justify-center md:justify-start gap-4">
            <span className="opacity-40 w-20 text-right">EMAIL</span> 
            <a href="mailto:harrydeng0123@gmail.com" className="hover:underline underline-offset-4">harrydeng0123@gmail.com</a>
          </p>
          <p className="flex items-center justify-center md:justify-start gap-4">
            <span className="opacity-40 w-20 text-right">GITHUB</span> 
            <a href="https://github.com/Hizome" className="hover:underline underline-offset-4">github.com/Hizome</a>
          </p>
        </div>
      </div>
    </div>
  )
};
