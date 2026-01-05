import { useState } from 'react';
import { MessageSquare, Database, Slack } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export default function Integrations() {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold tracking-tight">Integrations & Settings</h2>
                <p className="text-gray-500">Manage your external connections and preferences.</p>
            </div>

            <div className="grid gap-6">
                <IntegrationCard
                    icon={MessageSquare}
                    title="SMS Opt-in Verification"
                    description="Automatically send an SMS verification before calling new leads."
                    enabled={true}
                />
                <IntegrationCard
                    icon={Database}
                    title="HubSpot CRM Sync"
                    description="Sync call logs, transcripts, and sentiment scores to HubSpot contacts."
                    enabled={false}
                />
                <IntegrationCard
                    icon={Slack}
                    title="Slack Notifications"
                    description="Get real-time alerts in #sales-feed for hot leads and successful calls."
                    enabled={true}
                />
            </div>
        </div>
    );
}

function IntegrationCard({ icon: Icon, title, description, enabled: initialEnabled }) {
    const [enabled, setEnabled] = useState(initialEnabled);

    return (
        <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
                <div className="rounded-lg bg-gray-50 p-2">
                    <Icon className="h-6 w-6 text-gray-700" />
                </div>
                <div>
                    <h3 className="font-medium text-gray-900">{title}</h3>
                    <p className="text-sm text-gray-500">{description}</p>
                </div>
            </div>

            <button
                onClick={() => setEnabled(!enabled)}
                className={cn(
                    "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2",
                    enabled ? 'bg-gray-900' : 'bg-gray-200'
                )}
            >
                <span className="sr-only">Use setting</span>
                <span
                    className={cn(
                        "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                        enabled ? 'translate-x-5' : 'translate-x-0'
                    )}
                />
            </button>
        </div>
    )
}
