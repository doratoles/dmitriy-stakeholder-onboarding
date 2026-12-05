import React, { FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

interface EditStakeholderProps {
    stakeholder: {
        id: number;
        name: string;
        email: string;
        role: string;
        organization_id: number;
        influence: number;
        active: boolean;
        notes: string | null;
    };
    availableRoles: string[];
    availableOrganizations: { id: number; name: string }[];
}

export default function EditStakeholder({ stakeholder, availableRoles, availableOrganizations }: EditStakeholderProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: stakeholder.name,
        email: stakeholder.email,
        role: stakeholder.role,
        organization_id: stakeholder.organization_id,
        influence: stakeholder.influence,
        active: stakeholder.active,
        notes: stakeholder.notes || '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(`/stakeholders/${stakeholder.id}`);
    };

    return (
        <AppLayout header={<h2 className="text-xl font-semibold text-gray-800">Редагування стейкхолдера</h2>}>
            <Head title={`Редагувати — ${stakeholder.name}`} />

            <div className="py-8">
                <div className="stakeholder-directory-root">
                    <header className="stakeholder-page-header">
                        <div className="stakeholder-header-titles">
                            <h1 className="stakeholder-page-title">Редагування: {stakeholder.name}</h1>
                        </div>
                        <Link href={`/stakeholders/${stakeholder.id}`} className="stakeholder-btn stakeholder-btn-edit">
                            &larr; Скасувати
                        </Link>
                    </header>

                    <form onSubmit={handleSubmit} className="stakeholder-form" noValidate>
                        <div className="form-field-group">
                            <label className="form-label" htmlFor="name">Ім'я:</label>
                            <input
                                id="name"
                                type="text"
                                className={`form-control-input ${errors.name ? 'input-has-error' : ''}`}
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                            />
                            {errors.name && <div className="form-error-alert">{errors.name}</div>}
                        </div>

                        <div className="form-field-group">
                            <label className="form-label" htmlFor="email">Email:</label>
                            <input
                                id="email"
                                type="email"
                                className={`form-control-input ${errors.email ? 'input-has-error' : ''}`}
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                            />
                            {errors.email && <div className="form-error-alert">{errors.email}</div>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="form-field-group">
                                <label className="form-label" htmlFor="organization_id">Організація:</label>
                                <select
                                    id="organization_id"
                                    className="form-control-select"
                                    value={data.organization_id}
                                    onChange={(e) => setData('organization_id', Number(e.target.value))}
                                >
                                    {availableOrganizations.map((o) => (
                                        <option key={o.id} value={o.id}>{o.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-field-group">
                                <label className="form-label" htmlFor="role">Роль:</label>
                                <select
                                    id="role"
                                    className="form-control-select"
                                    value={data.role}
                                    onChange={(e) => setData('role', e.target.value)}
                                >
                                    {availableRoles.map((r) => (
                                        <option key={r} value={r}>{r}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-field-group">
                            <label className="form-label" htmlFor="influence">Вплив:</label>
                            <select
                                id="influence"
                                className="form-control-select"
                                value={data.influence}
                                onChange={(e) => setData('influence', Number(e.target.value))}
                            >
                                <option value={1}>1 — Дуже низький</option>
                                <option value={2}>2 — Низький</option>
                                <option value={3}>3 — Середній</option>
                                <option value={4}>4 — Високий</option>
                                <option value={5}>5 — Критичний</option>
                            </select>
                        </div>

                        <div className="form-field-group">
                            <label className="form-label" htmlFor="notes">Примітки:</label>
                            <textarea
                                id="notes"
                                rows={3}
                                className="form-control-input"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                            />
                        </div>

                        <div className="form-actions">
                            <button type="submit" disabled={processing} className="btn-submit">
                                {processing ? 'Збереження...' : 'Зберегти зміни'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
