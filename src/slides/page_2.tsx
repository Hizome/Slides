import { SlideConfig } from '../types';

export const page_2: SlideConfig = {
  title: "The Philosophy of Code",
  subtitle: "Clarity, Brevity, and Maintainability",
  content: (
    <div className="max-w-2xl space-y-8 text-lg leading-relaxed">
      <p>
        "Programs must be written for people to read, and only incidentally for machines to execute."
      </p>
      <ul className="space-y-4 list-none italic opacity-80">
        <li>— Modular architecture as a narrative structure.</li>
        <li>— Type safety as a contract of trust.</li>
        <li>— Performance as a respect for the user's time.</li>
      </ul>
    </div>
  )
};
