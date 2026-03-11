import { useState, useRef, useEffect } from "react";
import { Camera, Image as ImageIcon, Loader2, ScanLine } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/Layout";
import { AnalysisCard } from "@/components/AnalysisCard";
import { compressImage } from "@/components/ImageCompressor";
import { useCreateAnalysis } from "@/hooks/use-analyses";
import { useToast } from "@/hooks/use-toast";

const LOADING_STEPS = [
  "Analyzing leaf structure...",
  "Running AI disease detection model...",
  "Consulting agricultural database...",
  "Translating treatment to Malayalam...",
  "Finalizing results..."
];

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();
  const analyzeMutation = useCreateAnalysis();

  // Cycle through loading text to keep user engaged during long ML request
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (analyzeMutation.isPending) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
      }, 4000); // Change text every 4 seconds
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [analyzeMutation.isPending]);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Compress immediately to ensure small payload for API
      const base64 = await compressImage(file);
      setSelectedImage(base64);
      
      // Trigger API analysis
      analyzeMutation.mutate(base64, {
        onError: (error) => {
          toast({
            title: "Analysis Failed",
            description: error.message,
            variant: "destructive"
          });
          setSelectedImage(null);
        }
      });
    } catch (err) {
      toast({
        title: "Error processing image",
        description: "Please try another photo.",
        variant: "destructive"
      });
    }
    
    // Reset inputs
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleReset = () => {
    setSelectedImage(null);
    analyzeMutation.reset();
  };

  return (
    <Layout>
      <div className="px-6 py-8 flex flex-col min-h-full">
        
        {/* Header Introduction */}
        <AnimatePresence mode="wait">
          {!selectedImage && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center mb-10 mt-4"
            >
              <h2 className="text-3xl font-bold text-foreground mb-3 font-display">
                Check Your Crop
              </h2>
              <p className="text-ml text-lg text-muted-foreground px-4">
                നിങ്ങളുടെ വിളകളുടെ ഇലകളുടെ ഫോട്ടോ എടുക്കുക. രോഗം കണ്ടെത്താം.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* State 1: Upload UI */}
        <AnimatePresence mode="wait">
          {!selectedImage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-1 flex flex-col items-center justify-center gap-6"
            >
              {/* Hidden file inputs */}
              <input 
                type="file" 
                accept="image/*" 
                capture="environment" 
                ref={cameraInputRef} 
                onChange={handleImageSelect} 
                className="hidden" 
              />
              <input 
                type="file" 
                accept="image/*" 
                ref={fileInputRef} 
                onChange={handleImageSelect} 
                className="hidden" 
              />

              <button
                onClick={() => cameraInputRef.current?.click()}
                className="w-full relative overflow-hidden group bg-primary hover:bg-primary/90 text-primary-foreground p-8 rounded-3xl shadow-xl shadow-primary/25 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 active:translate-y-0"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex flex-col items-center gap-4 relative z-10">
                  <div className="p-4 bg-white/20 rounded-full backdrop-blur-sm">
                    <Camera className="w-12 h-12 text-white" />
                  </div>
                  <div>
                    <span className="block text-2xl font-bold tracking-tight mb-1">Take Photo</span>
                    <span className="text-ml text-primary-foreground/90 text-lg">ഫോട്ടോ എടുക്കുക</span>
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-4 w-full my-2">
                <div className="h-px flex-1 bg-border/80"></div>
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest">or</span>
                <div className="h-px flex-1 bg-border/80"></div>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-white border-2 border-border/50 text-foreground hover:border-primary/50 hover:bg-primary/5 p-6 rounded-3xl shadow-sm transition-all duration-300 flex items-center justify-center gap-4 hover:shadow-md active:scale-[0.98]"
              >
                <div className="p-3 bg-muted rounded-full">
                  <ImageIcon className="w-6 h-6 text-primary" />
                </div>
                <div className="text-left">
                  <span className="block font-semibold">Upload from Gallery</span>
                  <span className="text-ml text-sm text-muted-foreground">ഗാലറിയിൽ നിന്ന്</span>
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* State 2: Analyzing Image */}
        <AnimatePresence>
          {selectedImage && analyzeMutation.isPending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center mt-4"
            >
              <div className="relative w-full aspect-square max-w-sm rounded-3xl overflow-hidden shadow-2xl mb-8 border-4 border-primary/20">
                <img src={selectedImage} alt="Scanning" className="w-full h-full object-cover filter brightness-75" />
                
                {/* Scanning Animation Line */}
                <motion.div
                  animate={{ top: ["0%", "100%", "0%"] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 right-0 h-1 bg-primary z-10 scan-line"
                />
                
                {/* Center scan icon overlay */}
                <div className="absolute inset-0 flex items-center justify-center z-0">
                  <ScanLine className="w-20 h-20 text-white/50" />
                </div>
              </div>

              <div className="flex items-center gap-3 text-primary bg-primary/10 px-6 py-3 rounded-full">
                <Loader2 className="w-5 h-5 animate-spin" />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={loadingStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="font-medium"
                  >
                    {LOADING_STEPS[loadingStep]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* State 3: Results */}
        <AnimatePresence>
          {selectedImage && analyzeMutation.isSuccess && analyzeMutation.data && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full flex flex-col gap-6 mt-4"
            >
              <AnalysisCard analysis={analyzeMutation.data} />
              
              <button
                onClick={handleReset}
                className="mt-2 mb-8 w-full bg-white border border-border/80 text-foreground hover:bg-muted p-4 rounded-xl font-semibold shadow-sm transition-all duration-200 active:scale-95"
              >
                Scan Another Crop
              </button>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </Layout>
  );
}
