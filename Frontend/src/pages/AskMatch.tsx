import { AIChat } from '@/components/AIChat';

export default function AskMatch() {
  return (
    <div className="animate-fade-up max-w-2xl mx-auto">
      <AIChat matchId="demo" />
    </div>
  );
}
