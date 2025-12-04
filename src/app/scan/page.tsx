"use client";

import { useState } from "react";
import { analyzeEyeImage } from "@/lib/ai/gemini";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertTriangle, CheckCircle } from "lucide-react";

export default function ScanPage() {
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any | null>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
            setResult(null);
        }
    };

    const handleAnalyze = async () => {
        if (!image) return;

        setLoading(true);
        try {
            const data = await analyzeEyeImage(image);
            setResult(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6 max-w-2xl">
            <h1 className="text-3xl font-bold mb-6">AI Eye Disease Detection</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Upload Eye Image</CardTitle>
                    <CardDescription>
                        Upload a clear photo of the eye for AI analysis.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="picture">Eye Picture</Label>
                        <Input id="picture" type="file" accept="image/*" onChange={handleImageChange} />
                    </div>

                    {preview && (
                        <div className="mt-4">
                            <img src={preview} alt="Eye Preview" className="w-full max-h-64 object-cover rounded-md" />
                        </div>
                    )}

                    <Button onClick={handleAnalyze} disabled={!image || loading} className="w-full">
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {loading ? "Analyzing..." : "Analyze Image"}
                    </Button>

                    {result && (
                        <div className="mt-6 space-y-4">
                            <Alert variant={result.diagnosis.includes("Healthy") ? "default" : "destructive"}>
                                {result.diagnosis.includes("Healthy") ? (
                                    <CheckCircle className="h-4 w-4" />
                                ) : (
                                    <AlertTriangle className="h-4 w-4" />
                                )}
                                <AlertTitle>Analysis Result: {result.diagnosis}</AlertTitle>
                                <AlertDescription>
                                    Confidence: {(result.confidence * 100).toFixed(1)}%
                                </AlertDescription>
                            </Alert>

                            <div className="bg-muted p-4 rounded-md">
                                <h3 className="font-semibold mb-2">Recommendations:</h3>
                                <ul className="list-disc list-inside space-y-1 text-sm">
                                    {result.recommendations.map((rec: string, index: number) => (
                                        <li key={index}>{rec}</li>
                                    ))}
                                </ul>
                            </div>

                            <p className="text-xs text-muted-foreground text-center">
                                {result.disclaimer}
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
