import React, { useState } from 'react';
import { ArrowLeft, Save, PlayCircle } from 'lucide-react';
import { ScriptLine } from '../App';

interface Props {
    initialLines: ScriptLine[];
    onConfirm: (lines: ScriptLine[]) => void;
    onBack: () => void;
}

const ScriptEditor: React.FC<Props> = ({ initialLines, onConfirm, onBack }) => {
    const [lines, setLines] = useState(initialLines);

    const updateLine = (index: number, field: string, value: string) => {
        const newLines = [...lines];
        newLines[index] = { ...newLines[index], [field]: value };
        setLines(newLines);
    };

    return (
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-xl">
            <div className="flex justify-between items-center mb-6">
                <button onClick={onBack} className="text-slate-400 hover:text-white flex items-center gap-2">
                    <ArrowLeft className="w-5 h-5" /> Back
                </button>
                <div className="flex gap-2">
                    <button
                        onClick={() => onConfirm(lines)}
                        className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded-lg font-semibold flex items-center gap-2 transition-colors"
                    >
                        <PlayCircle className="w-5 h-5" /> Generate Audio
                    </button>
                </div>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {lines.map((line, idx) => (
                    <div key={idx} className={`p-4 rounded-lg border ${line.speaker.includes('1') ? 'bg-indigo-900/20 border-indigo-500/30' : 'bg-pink-900/20 border-pink-500/30'}`}>
                        <div className="flex justify-between mb-2">
                            <span className={`text-xs font-bold px-2 py-1 rounded ${line.speaker.includes('1') ? 'bg-indigo-500 text-white' : 'bg-pink-500 text-white'}`}>
                                {line.speaker}
                            </span>
                            <select
                                value={line.emotion || 'neutral'}
                                onChange={(e) => updateLine(idx, 'emotion', e.target.value)}
                                className="bg-slate-900 text-xs rounded px-2 py-1 border border-slate-700"
                            >
                                <option value="neutral">Neutral</option>
                                <option value="happy">Happy</option>
                                <option value="sad">Sad</option>
                                <option value="excited">Excited</option>
                                <option value="angry">Angry</option>
                            </select>
                        </div>
                        <textarea
                            className="w-full bg-transparent border-none focus:ring-0 text-slate-200 resize-none"
                            value={line.text}
                            onChange={(e) => updateLine(idx, 'text', e.target.value)}
                            rows={2}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ScriptEditor;
