import { Phone, CheckCircle, DollarSign, Filter, Calendar, TrendingUp } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export default function Dashboard({ calls }) {
    // Mock data to make the dashboard look active immediately ("Fake it till you make it")
    const baseCalls = 1240;
    const baseQualified = 312;
    const baseAmount = 450000;

    const totalCalls = baseCalls + calls.length;
    const callsTransferred = Math.floor(totalCalls * 0.42);
    const leadsQualified = baseQualified + Math.floor(calls.length * 0.25);
    const amountCaptured = baseAmount + (Math.floor(calls.length * 0.25) * 15000);

    return (
        <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard</h2>
                    <p className="text-sm text-gray-500">Overview of your loan agency performance.</p>
                </div>

                {/* Mock Filters */}
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                        <select className="h-9 w-[150px] rounded-md border border-gray-300 bg-white pl-9 text-xs font-medium text-gray-700 shadow-sm focus:border-gray-400 focus:outline-none">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                            <option>This Month</option>
                        </select>
                    </div>
                    <div className="relative">
                        <Filter className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                        <select className="h-9 w-[140px] rounded-md border border-gray-300 bg-white pl-9 text-xs font-medium text-gray-700 shadow-sm focus:border-gray-400 focus:outline-none">
                            <option>All Agents</option>
                            <option>Olive Main</option>
                            <option>Support Bot</option>
                        </select>
                    </div>
                    <button className="h-9 rounded-md bg-gray-900 px-4 text-xs font-medium text-white shadow hover:bg-gray-800">
                        Export Report
                    </button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <StatsCard
                    icon={Phone}
                    label="Calls Transferred"
                    value={callsTransferred.toString()}
                    sub="To human agents"
                    trend="+12%"
                    trendUp={true}
                />
                <StatsCard
                    icon={CheckCircle}
                    label="Leads Qualified"
                    value={leadsQualified.toString()}
                    sub="Pre-approval check"
                    trend="+5%"
                    trendUp={true}
                />
                <StatsCard
                    icon={DollarSign}
                    label="Loan Captures"
                    value={`$${amountCaptured.toLocaleString()}`}
                    sub="Est. value from leads"
                    trend="+8.5%"
                    trendUp={true}
                />
            </div>

            {/* Charts & Activity */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="col-span-2 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">Call Volume Trends</h3>
                    </div>
                    <div className="flex h-64 w-full items-end justify-between gap-2 px-2 pb-2">
                        {/* Mock Chart Bars */}
                        {[35, 45, 30, 60, 55, 75, 50, 65, 80, 70, 45, 90].map((h, i) => (
                            <div key={i} className="relative h-full w-full flex items-end group">
                                <div
                                    className="w-full rounded-t-sm bg-gray-200 group-hover:bg-green-500 transition-colors"
                                    style={{ height: `${h}%` }}
                                />
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 flex justify-between text-xs text-gray-400">
                        <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                    </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h3 className="mb-4 font-semibold text-gray-900">Recent Activity</h3>
                    <div className="space-y-6">
                        {[1, 2, 3, 4].map((_, i) => (
                            <div key={i} className="flex gap-3">
                                <div className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                                <div>
                                    <p className="text-sm font-medium text-gray-900">New lead qualified</p>
                                    <p className="text-xs text-gray-500">2 minutes ago • Agent Sarah</p>
                                </div>
                            </div>
                        ))}
                        <div className="flex gap-3">
                            <div className="mt-1 h-2 w-2 rounded-full bg-gray-300" />
                            <div>
                                <p className="text-sm font-medium text-gray-900">System maintenance</p>
                                <p className="text-xs text-gray-500">1 hour ago • Auto-scheduled</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatsCard({ icon: Icon, label, value, sub, trend, trendUp }) {
    return (
        <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">{label}</p>
                    <p className="mt-2 text-3xl font-bold text-gray-900 tracking-tight">{value}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-2">
                    <Icon className="h-5 w-5 text-gray-600" />
                </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
                {trend && (
                    <span className={cn("flex items-center text-xs font-medium", trendUp ? "text-green-600" : "text-red-600")}>
                        {trendUp ? <TrendingUp className="mr-1 h-3 w-3" /> : null}
                        {trend}
                    </span>
                )}
                <p className="text-xs text-gray-400">{sub}</p>
            </div>
        </div>
    );
}
