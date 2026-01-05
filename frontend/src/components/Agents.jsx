import { useState } from 'react';
import { User, PhoneCall, Loader2, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export default function Agents({ assistants, initiateCall, isCalling, callError }) {
    const [selectedAssistant, setSelectedAssistant] = useState(assistants[0]?.id || '');
    const [phoneNumber, setPhoneNumber] = useState('');

    const handleCall = () => {
        initiateCall(selectedAssistant, phoneNumber);
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold tracking-tight">Agents</h2>
                <p className="text-gray-500">Select an AI agent and launch a call.</p>
            </div>

            <div className="max-w-xl rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-lg font-medium">Initiate Outbound Call</h3>
                <div className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">Select Assistant</label>
                        <div className="relative">
                            <User className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <select
                                value={selectedAssistant}
                                onChange={(e) => setSelectedAssistant(e.target.value)}
                                className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-olive-500 focus:outline-none focus:ring-1 focus:ring-olive-500"
                            >
                                <option value="" disabled>Select an assistant</option>
                                {assistants.map(a => (
                                    <option key={a.id} value={a.id}>{a.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">Customer Number</label>
                        <div className="relative">
                            <PhoneCall className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input
                                type="tel"
                                placeholder="+1 555 123 4567"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-olive-500 focus:outline-none focus:ring-1 focus:ring-olive-500"
                            />
                        </div>
                    </div>

                    {callError && (
                        <div className="flex items-center gap-2 text-sm text-red-600">
                            <AlertCircle className="h-4 w-4" />
                            {callError}
                        </div>
                    )}

                    <button
                        onClick={handleCall}
                        disabled={isCalling || !selectedAssistant || !phoneNumber}
                        className="flex w-full items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
                    >
                        {isCalling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isCalling ? 'Initiating...' : 'Start Call'}
                    </button>
                </div>
            </div>
        </div>
    );
}
