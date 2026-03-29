import { SlideConfig } from '../types';
import { ArchitectureGraph } from '../components/ArchitectureGraph';

export const page_8: SlideConfig = {
  title: "System Architecture",
  subtitle: "Visualizing Data Flow & Microservices",
  content: (
    <div className="space-y-6 w-full">
      <p className="text-base opacity-80">
        Interactive node-based graphs are perfect for illustrating complex system architectures, state machines, or data pipelines. You can drag nodes around!
      </p>
      <ArchitectureGraph />
    </div>
  )
};
