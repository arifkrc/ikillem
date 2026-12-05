import { MotionConfig } from 'motion/react';
import { DilemmaFeed } from './components/DilemmaFeed';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FBF9F5]">
        <DilemmaFeed />
      </div>
    </MotionConfig>
  );
}
