import React, { FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

interface CreateStakeholderProps {
    availableRoles: string[];
    availableOrganizations: { id: number; name: string }[];
}

export default function CreateStakeholder({ availableRoles, availableOrganizations }: CreateStakeholderProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        role: availableRoles[0] || '',
        organization_id: availableOrganizations[0]?.id || ('' as unknown as number),
        influence: 3,
        active: true,
        notes: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/stakeholders');
    };

    return (
        <AppLayout header={<h2 className="text-xl font-semibold text-gray-800">Додати стейкхолдера</h2>}>
            <Head title="Новий стейкхолдер" />

            <div className="py-8">
                <div className="stakeholder-directory-root">
                    <header className="stakeholder-page-header">
                        <div className="stakeholder-header-titles">
                            <h1 className="stakeholder-page-title">Новий стейкхолдер</h1>
                            <p className="stakeholder-page-subtitle">Введіть дані особи та призначте організацію</p>
                        </div>
                        <Link href="/stakeholders" className="stakeholder-btn stakeholder-btn-edit">
                            &larr; До каталогу
                        </Link>
                    </header>

                    <form onSubmit={handleSubmit} className="stakeholder-form" noValidate>
                        <div className="form-field-group">
                            <label className="form-label" htmlFor="name">Повне ім'я:</label>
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
                            <label className="form-label" htmlFor="email">Email адреса:</label>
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
                                    className={`form-control-select ${errors.organization_id ? 'input-has-error' : ''}`}
                                    value={data.organization_id}
                                    onChange={(e) => setData('organization_id', Number(e.target.value))}
                                >
                                    <option value="" disabled>Оберіть організацію...</option>
                                    {availableOrganizations.map((org) => (
                                        <option key={org.id} value={org.id}>{org.name}</option>
                                    ))}
                                </select>
                                {errors.organization_id && <div className="form-error-alert">{errors.organization_id}</div>}
                            </div>

                            <div className="form-field-group">
                                <label className="form-label" htmlFor="role">Роль:</label>
                                <select
                                    id="role"
                                    className={`form-control-select ${errors.role ? 'input-has-error' : ''}`}
                                    value={data.role}
                                    onChange={(e) => setData('role', e.target.value)}
                                >
                                    {availableRoles.map((r) => (
                                        <option key={r} value={r}>{r}</option>
                                    ))}
                                </select>
                                {errors.role && <div className="form-error-alert">{errors.role}</div>}
                            </div>
                        </div>

                        <div className="form-field-group">
                            <label className="form-label" htmlFor="influence">Рівень впливу:</label>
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
                                {processing ? 'Збереження...' : 'Створити стейкхолдера'}
                            </button>
                            <button type="button" onClick={() => reset()} className="btn-clear">
                                Очистити форму
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
