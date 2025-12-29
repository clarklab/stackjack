import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { useSound } from "@/hooks/useSound";
import IntroductionScreen from "@/components/IntroductionScreen";
import StackJack from "@/components/StackJack";
import Claim from "@/pages/Claim";
import NotFound from "@/pages/not-found";
import backgroundMusicFile from "@assets/bg-loop-11_1758595257443.mp3";

function Router() {
  return (
    <Switch>
      <Route path="/" component={IntroductionScreen} />
      <Route path="/game" component={StackJack} />
      <Route path="/claim" component={Claim} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { playBackgroundMusic, isMuted } = useSound();

  // Start background music when app loads and restart when unmuting
  useEffect(() => {
    if (!isMuted) {
      console.log("App: Starting continuous background music");
      const stopMusic = playBackgroundMusic(backgroundMusicFile, 0.5); // 50% volume
      
      // Only clean up on app unmount or when muting
      return () => {
        console.log("App: Stopping background music");
        stopMusic();
      };
    }
  }, [playBackgroundMusic, isMuted]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
