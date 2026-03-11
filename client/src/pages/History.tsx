import { Layout } from "@/components/Layout";
import { useAnalyses } from "@/hooks/use-analyses";
import { format } from "date-fns";
import { Leaf, ChevronRight, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function History() {
  const { data: analyses, isLoading, isError } = useAnalyses();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <Layout>
      <div className="px-6 py-8">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-foreground font-display">Scan History</h2>
          <p className="text-ml text-muted-foreground mt-1">മുൻകാല പരിശോധനകൾ</p>
        </header>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="w-10 h-10 animate-spin text-primary/50 mb-4" />
            <p>Loading your history...</p>
          </div>
        ) : isError ? (
          <div className="bg-destructive/10 text-destructive p-6 rounded-2xl flex flex-col items-center text-center">
            <AlertTriangle className="w-10 h-10 mb-2" />
            <p className="font-semibold">Could not load history</p>
            <p className="text-sm opacity-80 mt-1">Please check your connection and try again.</p>
          </div>
        ) : !analyses || analyses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Leaf className="w-10 h-10 text-primary/60" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No scans yet</h3>
            <p className="text-muted-foreground text-ml">
              നിങ്ങൾ ഇതുവരെ പരിശോധനകൾ ഒന്നും നടത്തിയിട്ടില്ല.
            </p>
            <Link 
              href="/" 
              className="mt-6 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all inline-block"
            >
              Start Scanning
            </Link>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="flex flex-col gap-4"
          >
            {analyses.map((analysis) => {
              const isHealthy = analysis.diseaseName.toLowerCase().includes("healthy");
              const StatusIcon = isHealthy ? CheckCircle2 : AlertTriangle;
              
              return (
                <motion.div key={analysis.id} variants={itemVariants}>
                  <Link 
                    href={`/analysis/${analysis.id}`}
                    className="flex items-center gap-4 p-4 bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-md hover:border-primary/30 transition-all group"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted shrink-0 relative border border-border/50">
                      {analysis.imageUrl ? (
                        <img 
                          src={analysis.imageUrl} 
                          alt={analysis.diseaseName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Leaf className="w-6 h-6 text-muted-foreground/30" />
                        </div>
                      )}
                      {/* Status indicator pip */}
                      <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${isHealthy ? 'bg-primary' : 'bg-amber-500'}`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate capitalize">
                        {analysis.diseaseName.replace(/_/g, ' ')}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {analysis.createdAt ? format(new Date(analysis.createdAt), "MMM d, yyyy") : ""}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-border"></span>
                        <span className="text-xs font-medium text-primary">
                          {(analysis.confidence * 100).toFixed(0)}% Match
                        </span>
                      </div>
                    </div>
                    
                    <div className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
