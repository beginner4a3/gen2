import { useState } from 'react'
import PodcastInput from './components/PodcastInput'
import ScriptEditor from './components/ScriptEditor'
import AudioPreview from './components/AudioPreview'

export type ScriptLine = {
    speaker: string;
    text: string;
    emotion?: string;
}

function App() {
    const [step, setStep] = useState(1);
    const [scriptResponse, setScriptResponse] = useState<{ title: string, lines: ScriptLine[] } | null>(null);
    const [formData, setFormData] = useState<any>({});
    const [jobId, setJobId] = useState<string | null>(null);

    const handleScriptGenerated = (data: any, inputs: any) => {
        setScriptResponse(data);
        setFormData(inputs);
        setStep(2);
    };

    const handleScriptConfirmed = (updatedLines: ScriptLine[]) => {
        if (scriptResponse) {
            setScriptResponse({ ...scriptResponse, lines: updatedLines });
        }
        setStep(3);
    };

    const handleAudioJobStarted = (id: string) => {
        setJobId(id);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-darker to-dark text-white font-sans p-8">
            <div className="max-w-4xl mx-auto">
                <header className="mb-12 text-center">
                    <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mb-2">
                        AI Podcast Generator
                    </h1>
                    <p className="text-slate-400">Create studio-quality podcasts with AI voices</p>
                </header>

                {step === 1 && (
                    <PodcastInput onScriptGenerated={handleScriptGenerated} />
                )}

                {step === 2 && scriptResponse && (
                    <ScriptEditor
                        initialLines={scriptResponse.lines}
                        onConfirm={handleScriptConfirmed}
                        onBack={() => setStep(1)}
                    />
                )}

                {step === 3 && jobId === null && (
                    // This case might be transient if we start job immediately after confirming script
                    // But usually we might want a "Generate Audio" button in ScriptEditor or an intermediate state.
                    // Let's assume ScriptEditor calls the API then passes the JobID or we do it here.
                    // Refined: ScriptEditor passes final script back, then we show "Ready to Generate" or auto-start.
                    // Let's pass the confirmed script to AudioPreview and let it handle generation trigger.
                    <AudioPreview
                        scriptLines={scriptResponse!.lines}
                        voices={{ s1: formData.speaker1, s2: formData.speaker2, s1_ref: formData.s1_ref, s2_ref: formData.s2_ref }}
                        onBack={() => setStep(2)}
                    />
                )}
                {step === 3 && jobId !== null && (
                    <AudioPreview
                        scriptLines={scriptResponse!.lines}
                        voices={{ s1: formData.speaker1, s2: formData.speaker2, s1_ref: formData.s1_ref, s2_ref: formData.s2_ref }}
                        existingJobId={jobId}
                        onBack={() => setStep(2)}
                    />
                )}
            </div>
        </div>
    )
}

export default App
