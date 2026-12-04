import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

interface MetricData {
    totalStakeholders: number;
    highInfluenceCount: number;
    interactionsLastDays: number;
}

interface RecentInteraction {
    id: number;
    type: string;
    occurred_at: string;
    summary: string;
    stakeholder_name: string;
    stakeholder_id: number;
    user_name: string;
}

interface DashboardProps {
    metrics: MetricData;
    recentInteractions: RecentInteraction[];
}

export default function Dashboard({ metrics, recentInteractions }: DashboardProps) {
    return (
        <AppLayout header={<h2 className="text-xl font-semibold text-gray-800">Stakeholder Engagement Dashboard</h2>}>
            <Head title="Dashboard" />

            <div className="py-8">
                <div className="stakeholder-directory-root">
                    <div className="tracker-stats-grid">
                        <div className="tracker-stat-card">
                            <div className="tracker-stat-title">Всього стейкхолдерів</div>
                            <div className="tracker-stat-value">{metrics.totalStakeholders}</div>
                        </div>
                        <div className="tracker-stat-card">
                            <div className="tracker-stat-title">Високий вплив (Рівень 4-5)</div>
                            <div className="tracker-stat-value text-amber-600">{metrics.highInfluenceCount}</div>
                        </div>
                        <div className="tracker-stat-card">
                            <div className="tracker-stat-title">Взаємодій за 30 днів</div>
                            <div className="tracker-stat-value text-blue-600">{metrics.interactionsLastDays}</div>
                        </div>
                    </div>

                    <div className="stakeholder-page-header">
                        <div className="stakeholder-header-titles">
                            <h3 className="stakeholder-page-title">Останні зафіксовані комунікації</h3>
                            <p className="stakeholder-page-subtitle">5 найновіших подій залучення стейкхолдерів</p>
                        </div>
                        <div className="stakeholder-header-actions">
                            <Link href="/stakeholders" className="stakeholder-btn stakeholder-btn-create">
                                До каталогу стейкхолдерів &rarr;
                            </Link>
                        </div>
                    </div>

                    {recentInteractions.length === 0 ? (
                        <div className="stakeholder-empty-state">
                            Жодної взаємодії ще не зафіксовано. Перейдіть до профілю будь-якого стейкхолдера, щоб додати перший запис.
                        </div>
                    ) : (
                        <div className="tracker-timeline">
                            {recentInteractions.map((item) => (
                                <div key={item.id} className="tracker-timeline-item">
                                    <div className="tracker-timeline-header">
                                        <div>
                                            <span className="tracker-timeline-type">{item.type}</span>
                                            <span className="ml-3 text-sm font-semibold text-gray-800">
                                                Стейкхолдер: {item.stakeholder_name}
                                            </span>
                                        </div>
                                        <span className="tracker-timeline-date">{item.occurred_at}</span>
                                    </div>
                                    <div className="tracker-timeline-summary">{item.summary}</div>
                                    <div className="tracker-timeline-footer">
                                        <span>Автор запису: {item.user_name}</span>
                                        <Link href={`/stakeholders/${item.stakeholder_id}`} className="text-blue-600 hover:underline text-xs">
                                            Переглянути профіль &rarr;
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
