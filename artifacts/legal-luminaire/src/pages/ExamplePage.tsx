/**
 * ExamplePage — single page for the Week 04 drafting-intake examples
 * (EX-033 … EX-041). Replaces the nine near-identical Example33Page …
 * Example41Page components (D-3); /example-33 … /example-41 redirect here.
 */
import { useRoute } from "wouter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Scale } from "lucide-react";
import { findExample } from "@/data/examples";
import NotFound from "@/pages/not-found";

export default function ExamplePage() {
  const [, params] = useRoute("/example/:id");
  const example = params?.id ? findExample(params.id) : undefined;

  if (!example) return <NotFound />;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card className="shadow-lg backdrop-blur-sm bg-white/70 border border-primary/20">
        <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-t-lg">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl font-bold">
              {example.id} – {example.domain}
            </CardTitle>
          </div>
          <Badge variant="outline" className="mt-2">{example.complexity}</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <p><strong>Approach:</strong> {example.approachStatus}</p>
          <p><strong>Documents:</strong> {example.documents.join(", ")}</p>
          <p><strong>Action Plan:</strong> {example.actionPlan}</p>
          <p><strong>Draft Status:</strong> {example.draftStatus}</p>
        </CardContent>
      </Card>
    </div>
  );
}
