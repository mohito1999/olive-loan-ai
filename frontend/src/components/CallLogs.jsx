import { useState } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { FileText, Play, MessageSquare } from 'lucide-react';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export default function CallLogs({ calls }) {
    const [expandedCall, setExpandedCall] = useState(null);

    const toggleExpand = (callId) => {
        if (expandedCall === callId) {
            setExpandedCall(null);
        } else {
            setExpandedCall(callId);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold tracking-tight">Call Logs</h2>
                <p className="text-gray-500">Real-time status and artifacts from your AI calls.</p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-500">
                            <tr>
                                <th className="px-6 py-3 font-medium">Status</th>
                                <th className="px-6 py-3 font-medium">Customer</th>
                                <th className="px-6 py-3 font-medium">Duration</th>
                                <th className="px-6 py-3 font-medium">Cost</th>
                                <th className="px-6 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {calls.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                        No calls recorded yet.
                                    </td>
                                </tr>
                            ) : (
                                calls.map((call) => (
                                    <>
                                        <tr key={call.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <StatusBadge status={call.status} />
                                            </td>
                                            <td className="px-6 py-4 font-medium">{call.customer_number}</td>
                                            <td className="px-6 py-4 text-gray-500">
                                                {call.duration ? `${Math.round(call.duration)}s` : '-'}
                                            </td>
                                            <td className="px-6 py-4 font-mono">
                                                {call.cost ? `$${call.cost.toFixed(4)}` : '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => toggleExpand(call.id)}
                                                    className="text-olive-600 hover:text-olive-900 font-medium text-xs underline"
                                                >
                                                    {expandedCall === call.id ? 'Hide Details' : 'View Details'}
                                                </button>
                                            </td>
                                        </tr>
                                        {expandedCall === call.id && (
                                            <tr className="bg-gray-50/50">
                                                <td colSpan="5" className="px-6 py-4 space-y-4 shadow-inner">
                                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                                        {/* Transcript */}
                                                        <div className="flex flex-col rounded-lg border border-gray-200 bg-white p-4 h-[400px]">
                                                            <h4 className="mb-4 flex items-center gap-2 font-medium text-gray-900">
                                                                <MessageSquare className="h-4 w-4" /> Transcript
                                                            </h4>
                                                            <div className="flex-1 overflow-y-auto space-y-4 p-2">
                                                                <TranscriptViewer transcript={call.transcript} />
                                                            </div>
                                                        </div>

                                                        {/* Recording & Metadata */}
                                                        <div className="space-y-4">
                                                            <div className="rounded-lg border border-gray-200 bg-white p-4">
                                                                <h4 className="mb-4 flex items-center gap-2 font-medium text-gray-900">
                                                                    <Play className="h-4 w-4" /> Recording
                                                                </h4>
                                                                {call.recordingUrl ? (
                                                                    <div className="rounded-md bg-gray-100 p-2">
                                                                        <audio controls className="w-full h-8">
                                                                            <source src={call.recordingUrl} type="audio/wav" />
                                                                            Your browser does not support the audio element.
                                                                        </audio>
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex items-center justify-center p-8 text-xs text-gray-500 bg-gray-50 rounded-md border border-dashed border-gray-200">
                                                                        Recording processing or unavailable.
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <div className="rounded-lg border border-gray-200 bg-white p-4">
                                                                <h4 className="mb-4 flex items-center gap-2 font-medium text-gray-900">
                                                                    <FileText className="h-4 w-4" /> Call Metadata
                                                                </h4>
                                                                <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                                                                    <div>
                                                                        <p className="font-medium text-gray-500 mb-1">Call ID</p>
                                                                        <p className="font-mono text-gray-900 bg-gray-50 p-1 rounded border border-gray-100 truncate">{call.id}</p>
                                                                    </div>
                                                                    <div>
                                                                        <p className="font-medium text-gray-500 mb-1">Ended Reason</p>
                                                                        <p className="font-medium text-gray-900 bg-gray-50 p-1 rounded border border-gray-100">{call.endedReason || '-'}</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function TranscriptViewer({ transcript }) {
    if (!transcript) {
        return <p className="text-center text-xs text-gray-400 italic mt-10">No transcript available available.</p>;
    }

    // Heuristic parsing: looking for "AI:" or "User:" at the start of segments
    // Simple split might fail if the user says "User:", so we use a robust regex split
    const parts = transcript.split(/(AI:|User:)/).filter(Boolean);
    const messages = [];

    let currentRole = null;

    for (const part of parts) {
        if (part === 'AI:') {
            currentRole = 'AI';
        } else if (part === 'User:') {
            currentRole = 'User';
        } else if (currentRole) {
            messages.push({ role: currentRole, text: part.trim() });
            currentRole = null;
        }
    }

    // Fallback if parsing failed (e.g. format isn't distinct)
    if (messages.length === 0 && transcript.length > 0) {
        return <p className="p-3 text-xs text-gray-600 font-mono whitespace-pre-wrap">{transcript}</p>;
    }

    return (
        <div className="space-y-4">
            {messages.map((msg, i) => (
                <div key={i} className={cn("flex", msg.role === 'User' ? "justify-end" : "justify-start")}>
                    <div className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm",
                        msg.role === 'User'
                            ? "bg-gray-900 text-white rounded-tr-none"
                            : "bg-gray-100 text-gray-800 rounded-tl-none"
                    )}>
                        <p className="text-xs font-semibold mb-1 opacity-50">{msg.role}</p>
                        <p>{msg.text}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}


function StatusBadge({ status }) {
    const styles = {
        queued: "bg-yellow-100 text-yellow-800 border-yellow-200",
        ringing: "bg-blue-100 text-blue-800 border-blue-200",
        "in-progress": "bg-green-100 text-green-800 border-green-200",
        completed: "bg-gray-100 text-gray-800 border-gray-200",
        "ended-completed": "bg-gray-100 text-gray-800 border-gray-200",
        failed: "bg-red-100 text-red-800 border-red-200",
    };

    const variant = styles[status] || "bg-gray-100 text-gray-800 border-gray-200";

    return (
        <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide", variant)}>
            {status}
        </span>
    );
}
