import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Leaf, Calendar } from "lucide-react";
import { format } from "date-fns";
import type { AnalysisResponse } from "@shared/routes";

interface AnalysisCardProps {
  analysis: AnalysisResponse;
  delay?: number;
}

export function AnalysisCard({ analysis, delay = 0 }: AnalysisCardProps) {
  const isHealthy = analysis.diseaseName.toLowerCase().includes("healthy");
  const StatusIcon = isHealthy ? CheckCircle2 : AlertTriangle;
  const statusColor = isHealthy ? "text-primary" : "text-amber-500";
  const statusBg = isHealthy ? "bg-primary/10" : "bg-amber-500/10";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className="bg-card rounded-2xl overflow-hidden card-shadow flex flex-col"
    >
      {/* Image Header */}
      {analysis.imageUrl && (
        <div className="relative h-48 w-full bg-muted overflow-hidden">
          <img 
            src={analysis.imageUrl} 
            alt="Analyzed crop" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
            <div className="flex items-center gap-2 text-white/90 text-sm">
              <Calendar className="w-4 h-4" />
              <span>
                {analysis.createdAt ? format(new Date(analysis.createdAt), "MMM d, yyyy") : "Just now"}
              </span>
            </div>
            
            <div className={`px-3 py-1 rounded-full backdrop-blur-md flex items-center gap-1.5 text-sm font-semibold shadow-lg ${isHealthy ? 'bg-primary/90 text-white' : 'bg-white/90 text-foreground'}`}>
              <span>{(analysis.confidence * 100).toFixed(0)}% Match</span>
            </div>
          </div>
        </div>
      )}

      {/* Content Body */}
      <div className="p-6 flex flex-col gap-6">
        
        {/* Diagnosis Section */}
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-full ${statusBg} flex items-center justify-center shrink-0`}>
            <StatusIcon className={`w-6 h-6 ${statusColor}`} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Diagnosis</h3>
            <h2 className="text-xl font-bold text-foreground capitalize leading-tight">
              {analysis.diseaseName.replace(/_/g, ' ')}
            </h2>
          </div>
        </div>

        <div className="h-px w-full bg-border/50" />

        {/* Treatment Section (Malayalam focus) */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Leaf className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-foreground">Treatment & Advice</h3>
            <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground ml-auto">മലയാളം</span>
          </div>
          
          <div className="bg-primary/5 border border-primary/10 rounded-xl p-5 shadow-inner">
            <p className="text-ml text-foreground/90 text-lg whitespace-pre-wrap leading-relaxed">
              {analysis.treatmentMalayalam}
            </p>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
