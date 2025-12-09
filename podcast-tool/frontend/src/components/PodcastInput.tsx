import React, { useState } from 'react';
import axios from 'axios';
import { Upload, Mic, Settings, Play } from 'lucide-react';

interface Props {
    onScriptGenerated: (data: any, inputs: any) => void;
}

const PodcastInput: React.FC<Props> = ({ onScriptGenerated }) => {
    const [topic, setTopic] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [speaker1, setSpeaker1] = useState('English_Male');
    const [speaker2, setSpeaker2] = useState('Hindi_Female');
    const [apiKey, setApiKey] = useState('');
    const [provider, setProvider] = useState('openai');

    const handleGenerate = async () => {
        setLoading(true);
        try {
            let sourceText = "";
            if (file) {
                const formData = new FormData();
                formData.append('file', file);
                const uploadRes = await axios.post('http://localhost:8000/api/v1/upload', formData);
                sourceText = uploadRes.data.extracted_text;
            }

            const payload = {
                topic: topic,
                source_text: sourceText,
                duration: 5,
                language: "English/Mixed",
                speaker1_style: "Host",
                speaker2_style: "Guest",
                api_key_openai: provider === 'openai' ? apiKey : undefined,
                api_key_gemini: provider === 'gemini' ? apiKey : undefined,
                model_provider: provider
            };

            const scriptRes = await axios.post('http://localhost:8000/api/v1/script/generate', payload);

            onScriptGenerated(scriptRes.data, {
                topic,
                speaker1,
                speaker2,
                s1_ref: null, // Placeholder for voice cloning file
                s2_ref: null
            });

        } catch (error) {
            console.error("Error generating script:", error);
            alert("Failed to generate script. Check console/API Key.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Settings className="w-6 h-6 text-primary" /> Configuration
            </h2>

            <div className="space-y-6">
                {/* Topic Input */}
                <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Podcast Topic</label>
                    <input
                        type="text"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none"
                        placeholder="e.g., The Future of AI in India"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    />
                </div>

                {/* File Upload */}
                <div>
                    <label className="block text-sm font-medium mb-2 text-slate-300">Source Material (PDF/Docs)</label>
                    <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer relative">
                        <input
                            type="file"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                        />
                        <Upload className="w-8 h-8 mx-auto mb-2 text-slate-500" />
                        <p className="text-slate-400">{file ? file.name : "Drop files here or click to upload"}</p>
                    </div>
                </div>

                {/* Voice Selection */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-2 text-slate-300">Speaker 1</label>
                        <select
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3"
                            value={speaker1}
                            onChange={(e) => setSpeaker1(e.target.value)}
                        >
                            <option value="English_Male">English Male</option>
                            <option value="Tamil_Female">Tamil Female</option>
                            <option value="Hindi_Male">Hindi Male</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 text-slate-300">Speaker 2</label>
                        <select
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3"
                            value={speaker2}
                            onChange={(e) => setSpeaker2(e.target.value)}
                        >
                            <option value="Hindi_Female">Hindi Female</option>
                            <option value="English_Female">English Female</option>
                            <option value="Malayalam_Male">Malayalam Male</option>
                        </select>
                    </div>
                </div>

                {/* LLM Settings */}
                <div className="bg-slate-900/50 p-4 rounded-lg">
                    <label className="block text-sm font-medium mb-2 text-slate-300">LLM Provider Key</label>
                    <div className="flex gap-2">
                        <select
                            className="bg-slate-900 border border-slate-700 rounded-lg p-3"
                            value={provider}
                            onChange={(e) => setProvider(e.target.value)}
                        >
                            <option value="openai">OpenAI</option>
                            <option value="gemini">Gemini</option>
                        </select>
                        <input
                            type="password"
                            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-3"
                            placeholder="Enter API Key"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                        />
                    </div>
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={loading || (!topic && !file)}
                    className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 py-4 rounded-lg font-bold text-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                    {loading ? (
                        <span className="animate-pulse">Generating Script...</span>
                    ) : (
                        <>Generate Script <Play className="w-5 h-5" /></>
                    )}
                </button>
            </div>
        </div>
    );
};

export default PodcastInput;
