import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Play, Pause, Square, Download, ArrowLeft, Loader2 } from 'lucide-react';
import { ScriptLine } from '../App';

interface Props {
    scriptLines: ScriptLine[];
    voices: any;
    existingJobId?: string;
    onBack: () => void;
}

const AudioPreview: React.FC<Props> = ({ scriptLines, voices, existingJobId, onBack }) => {
    const [jobId, setJobId] = useState<string | null>(existingJobId || null);
    const [status, setStatus] = useState('idle'); // idle, running, completed, stopped, failed
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [logs, setLogs] = useState<string[]>([]);

    useEffect(() => {
        if (!existingJobId) {
            startGeneration();
        } else {
            pollStatus(existingJobId);
        }
    }, [existingJobId]);

    const startGeneration = async () => {
        try {
            setStatus('running');
            setLogs(prev => [...prev, "Starting generation job..."]);
            const res = await axios.post('http://localhost:8000/api/v1/tts/generate-podcast', {
                script_lines: scriptLines,
                speaker1_voice: voices.s1,
                speaker2_voice: voices.s2,
                speaker1_ref_audio: voices.s1_ref,
                speaker2_ref_audio: voices.s2_ref
            });
            setJobId(res.data.job_id);
            pollStatus(res.data.job_id);
        } catch (e) {
            console.error(e);
            setStatus('failed');
            setLogs(prev => [...prev, "Failed to start generation."]);
        }
    };

    const stopGeneration = async () => {
        if (jobId) {
            await axios.post(`http://localhost:8000/api/v1/tts/stop/${jobId}`);
            setStatus('stopped');
            setLogs(prev => [...prev, "Generation stopped by user."]);
        }
    };

    const pollStatus = (id: string) => {
        const interval = setInterval(async () => {
            try {
                const res = await axios.get(`http://localhost:8000/api/v1/tts/status/${id}`);
                const s = res.data.status;

                if (s === 'completed') {
                    setStatus('completed');
                    setAudioUrl(res.data.output_url);
                    setLogs(prev => [...prev, "Generation Complete!"]);
                    clearInterval(interval);
                } else if (s === 'stopped' || s === 'failed' || s === 'error') {
                    setStatus(s);
                    setLogs(prev => [...prev, `Generation ended with status: ${s}`]);
                    clearInterval(interval);
                } else {
                    // still running
                    // occasionally add log
                    // setLogs(prev => [...prev, "Processing segment..."]);
                }
            } catch (e) {
                console.error("Poll error", e);
            }
        }, 2000);

        return () => clearInterval(interval);
    };

    return (
        <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700 text-center">
            <div className="flex justify-start mb-8">
                <button onClick={onBack} className="text-slate-400 hover:text-white flex items-center gap-2">
                    <ArrowLeft className="w-5 h-5" /> Back to Editor
                </button>
            </div>

            <div className="mb-8">
                {status === 'running' && (
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative">
                            <div className="w-24 h-24 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                            <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-400" />
                        </div>
                        <h3 className="text-xl font-bold animate-pulse">Generating your Podcast...</h3>
                        <p className="text-slate-400">This may take a few minutes depending on length.</p>

                        <button
                            onClick={stopGeneration}
                            className="mt-4 px-6 py-2 bg-red-500/20 text-red-400 border border-red-500/50 rounded-full hover:bg-red-500/30 flex items-center gap-2 mx-auto transition-colors"
                        >
                            <Square className="w-4 h-4 fill-current" /> Stop Generation
                        </button>
                    </div>
                )}

                {status === 'completed' && audioUrl && (
                    <div className="space-y-6">
                        <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-green-900/50">
                            <Play className="w-10 h-10 text-white fill-current ml-1" />
                        </div>
                        <h3 className="text-2xl font-bold text-white">Podcast Ready!</h3>

                        <audio controls className="w-full max-w-lg mx-auto" src={audioUrl}>
                            Your browser does not support the audio element.
                        </audio>

                        <a
                            href={audioUrl}
                            download
                            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 rounded-lg hover:bg-indigo-700 font-bold transition-colors"
                        >
                            <Download className="w-5 h-5" /> Download MP3
                        </a>
                    </div>
                )}

                {(status === 'failed' || status === 'error' || status === 'stopped') && (
                    <div className="text-red-400 p-4 border border-red-900/50 bg-red-900/20 rounded-lg">
                        Generation ended: {status}
                    </div>
                )}
            </div>

            <div className="bg-slate-950 p-4 rounded-lg text-left font-mono text-sm h-40 overflow-y-auto text-slate-500">
                {logs.map((log, i) => <div key={i}>&gt; {log}</div>)}
            </div>
        </div>
    );
};

export default AudioPreview;
