import { Layout } from "@/components/Layout";
import { AnalysisCard } from "@/components/AnalysisCard";
import { useAnalysis } from "@/hooks/use-analyses";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Loader2, AlertTriangle } from "lucide-react";

export default function AnalysisDetail() {
  const [, params] = useRoute("/analysis/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  
  const { data: analysis, isLoading, isError } = useAnalysis(id);

  return (
    <Layout>
      <div className="px-6 py-6">
        <Link 
          href="/history"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to History
        </Link>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 text-muted-foreground">
            <Loader2 className="w-10 h-10 animate-spin text-primary/50 mb-4" />
            <p>Loading analysis details...</p>
          </div>
        ) : isError || !analysis ? (
          <div className="bg-destructive/10 text-destructive p-8 rounded-2xl flex flex-col items-center text-center mt-10">
            <AlertTriangle className="w-12 h-12 mb-3" />
            <p className="font-bold text-lg">Analysis Not Found</p>
            <p className="text-sm opacity-80 mt-2 mb-6">We couldn't load the details for this scan.</p>
            <Link 
              href="/history" 
              className="px-6 py-2 bg-background border border-destructive/20 rounded-lg text-destructive font-medium hover:bg-destructive/10"
            >
              Go Back
            </Link>
          </div>
        ) : (
          <div className="pb-10">
            <AnalysisCard analysis={analysis} />
          </div>
        )}
      </div>
    </Layout>
  );
}
