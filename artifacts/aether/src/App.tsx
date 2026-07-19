import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AetherUniverse } from '@/components/AetherUniverse';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AetherUniverse />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
