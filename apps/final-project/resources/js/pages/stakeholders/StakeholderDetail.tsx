import React, { useState, FormEvent } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

interface InteractionItem {
    id: number;
    type: string;
    occurred_at: string;
    summary: string;
    user_name: string;
    can: {
        update: boolean;
        delete: boolean;
    };
}

interface StakeholderOwner {
    id: number;
    name: string;
    email: string;
    last_seen_at?: string | null;
}

interface StakeholderOrganization {
    id: number;
    name: string;
    domain: string | null;
}

interface StakeholderDetailModel {
    id: number;
    name: string;
    email: string;
    role: string;
    influence: number;
    active: boolean;
    notes: string | null;
    organization: StakeholderOrganization;
    owner: StakeholderOwner;
    owner_is_online?: boolean;
    can: {
        update: boolean;
        delete: boolean;
    };
}

interface StakeholderDetailProps {
    stakeholder: StakeholderDetailModel;
    interactions: InteractionItem[];
    interactionTypes: string[];
}

export default function StakeholderDetail({ stakeholder, interactions, interactionTypes }: StakeholderDetailProps) {
    const [interactionToDelete, setInteractionToDelete] = useState<InteractionItem | null>(null);
    const [refreshingStatus, setRefreshingStatus] = useState<boolean>(false);
    const isOwnerOnline = stakeholder.owner_is_online ?? false;

    const { data, setData, post, processing, errors, reset } = useForm<{
        stakeholder_id: number;
        type: string;
        occurred_at: string;
        summary: string;
    }>({
        stakeholder_id: stakeholder.id,
        type: interactionTypes[0] || 'Meeting',
        occurred_at: new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'Europe/Kyiv',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date()).replace(' ', 'T'),
        summary: '',
    });

    const handleRefreshStatus = (): void => {
        router.reload({
            only: ['stakeholder'],
            onStart: () => setRefreshingStatus(true),
            onFinish: () => setRefreshingStatus(false),
        });
    };

    const handleCreateInteraction = (e: FormEvent) => {
        e.preventDefault();
        post('/interactions', {
            preserveScroll: true,
            onSuccess: () => reset('summary'),
        });
    };

    const confirmDeleteInteraction = () => {
        if (!interactionToDelete) return;
        router.delete(`/interactions/${interactionToDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => setInteractionToDelete(null),
        });
    };

    return (
        <AppLayout header={<h2 className="text-xl font-semibold text-gray-800">Профіль стейкхолдера</h2>}>
            <Head title={`Стейкхолдер — ${stakeholder.name}`} />

            <div className="py-8">
                <div className="stakeholder-directory-root">
                    <header className="stakeholder-page-header">
                        <div className="stakeholder-header-titles">
                            <h1 className="stakeholder-page-title">{stakeholder.name}</h1>
                            <p className="stakeholder-page-subtitle">
                                {stakeholder.role} у {stakeholder.organization.name} (Куратор: {stakeholder.owner.name} &bull;{' '}
                                <span className={isOwnerOnline ? 'text-green-700 font-medium' : 'text-gray-500'}>
                                    {isOwnerOnline ? 'онлайн' : 'офлайн понад 5 хв'}
                                </span>
                                )
                            </p>
                        </div>
                        <div className="stakeholder-header-actions">
                            <button
                                type="button"
                                onClick={handleRefreshStatus}
                                disabled={refreshingStatus}
                                className="stakeholder-btn stakeholder-btn-edit"
                            >
                                {refreshingStatus ? 'Оновлення...' : 'Оновити статус'}
                            </button>
                            {stakeholder.can.update && (
                                <Link href={`/stakeholders/${stakeholder.id}/edit`} className="stakeholder-btn stakeholder-btn-edit">
                                    Редагувати профіль
                                </Link>
                            )}
                            <Link href="/stakeholders" className="stakeholder-btn stakeholder-btn-edit">
                                &larr; До каталогу
                            </Link>
                        </div>
                    </header>

                    <div className="stakeholder-form">
                        <table className="stakeholder-table">
                            <tbody>
                            <tr className="stakeholder-table-row">
                                <td className="stakeholder-table-cell font-semibold text-gray-600">Email</td>
                                <td className="stakeholder-table-cell">{stakeholder.email}</td>
                            </tr>
                            <tr className="stakeholder-table-row">
                                <td className="stakeholder-table-cell font-semibold text-gray-600">Організація</td>
                                <td className="stakeholder-table-cell">{stakeholder.organization.name} ({stakeholder.organization.domain || 'без домену'})</td>
                            </tr>
                            <tr className="stakeholder-table-row">
                                <td className="stakeholder-table-cell font-semibold text-gray-600">Рівень впливу</td>
                                <td className="stakeholder-table-cell">
                                    <span className="stakeholder-badge-influence">{stakeholder.influence}</span>
                                </td>
                            </tr>
                            <tr className="stakeholder-table-row">
                                <td className="stakeholder-table-cell font-semibold text-gray-600">Статус</td>
                                <td className="stakeholder-table-cell">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                stakeholder.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}
                                        >
                                            {stakeholder.active ? 'Активний' : 'Архівний'}
                                        </span>
                                        {!stakeholder.active && !isOwnerOnline && (
                                            <span className="text-xs text-gray-500">
                                                (куратор офлайн понад 5 хв)
                                            </span>
                                        )}
                                    </div>
                                </td>
                            </tr>
                            {stakeholder.notes && (
                                <tr className="stakeholder-table-row">
                                    <td className="stakeholder-table-cell font-semibold text-gray-600">Примітки</td>
                                    <td className="stakeholder-table-cell text-gray-700">{stakeholder.notes}</td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-8">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Зафіксувати нову взаємодію</h3>
                        <form onSubmit={handleCreateInteraction} className="stakeholder-form" noValidate>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="form-field-group">
                                    <label className="form-label" htmlFor="type">Тип взаємодії:</label>
                                    <select
                                        id="type"
                                        className={`form-control-select ${errors.type ? 'input-has-error' : ''}`}
                                        value={data.type}
                                        onChange={(e) => setData('type', e.target.value)}
                                    >
                                        {interactionTypes.map((t) => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                    {errors.type && <div className="form-error-alert">{errors.type}</div>}
                                </div>

                                <div className="form-field-group">
                                    <label className="form-label" htmlFor="occurred_at">Дата та час:</label>
                                    <input
                                        id="occurred_at"
                                        type="datetime-local"
                                        className={`form-control-input ${errors.occurred_at ? 'input-has-error' : ''}`}
                                        value={data.occurred_at}
                                        onChange={(e) => setData('occurred_at', e.target.value)}
                                    />
                                    {errors.occurred_at && <div className="form-error-alert">{errors.occurred_at}</div>}
                                </div>
                            </div>

                            <div className="form-field-group">
                                <label className="form-label" htmlFor="summary">Підсумки зустрічі / комунікації:</label>
                                <textarea
                                    id="summary"
                                    rows={3}
                                    placeholder="Опишіть ключові домовленості, питання та наступні кроки..."
                                    className={`form-control-input ${errors.summary ? 'input-has-error' : ''}`}
                                    value={data.summary}
                                    onChange={(e) => setData('summary', e.target.value)}
                                />
                                {errors.summary && <div className="form-error-alert">{errors.summary}</div>}
                            </div>

                            <div className="form-actions">
                                <button type="submit" disabled={processing} className="btn-submit">
                                    {processing ? 'Збереження...' : 'Зберегти взаємодію'}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="mt-8">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Історія залучення ({interactions.length})</h3>

                        {interactions.length === 0 ? (
                            <div className="stakeholder-empty-state">
                                Історія взаємодій порожня. Додайте перший запис вище.
                            </div>
                        ) : (
                            <div className="tracker-timeline">
                                {interactions.map((interaction) => (
                                    <div key={interaction.id} className="tracker-timeline-item">
                                        <div className="tracker-timeline-header">
                                            <span className="tracker-timeline-type">{interaction.type}</span>
                                            <span className="tracker-timeline-date">{interaction.occurred_at}</span>
                                        </div>
                                        <div className="tracker-timeline-summary">{interaction.summary}</div>
                                        <div className="tracker-timeline-footer">
                                            <span>Зафіксував(-ла): {interaction.user_name}</span>
                                            <div className="flex gap-2">
                                                {interaction.can.update && (
                                                    <Link href={`/interactions/${interaction.id}/edit`} className="stakeholder-btn stakeholder-btn-edit">
                                                        Редагувати
                                                    </Link>
                                                )}
                                                {interaction.can.delete && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setInteractionToDelete(interaction)}
                                                        className="stakeholder-btn stakeholder-btn-delete"
                                                    >
                                                        Видалити
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {interactionToDelete && (
                        <div className="stakeholder-modal-overlay">
                            <div className="stakeholder-modal-card">
                                <h3 className="font-bold text-lg text-gray-900">Видалення взаємодії</h3>
                                <p className="text-sm text-gray-600 mt-2">
                                    Ви впевнені, що бажаєте видалити цей запис взаємодії? Дію неможливо скасувати.
                                </p>
                                <div className="stakeholder-modal-actions">
                                    <button
                                        type="button"
                                        onClick={() => setInteractionToDelete(null)}
                                        className="stakeholder-btn stakeholder-btn-edit"
                                    >
                                        Скасувати
                                    </button>
                                    <button
                                        type="button"
                                        onClick={confirmDeleteInteraction}
                                        className="stakeholder-btn stakeholder-btn-delete"
                                    >
                                        Видалити
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
