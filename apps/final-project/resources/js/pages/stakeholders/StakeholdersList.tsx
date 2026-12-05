import React, { useState, FormEvent } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

export interface Stakeholder {
    id: number;
    name: string;
    email: string;
    role: string;
    organization: string;
    organization_id: number;
    influence: number;
    owner_name: string;
    can: {
        update: boolean;
        delete: boolean;
    };
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedStakeholders {
    data: Stakeholder[];
    links: PaginationLink[];
    total: number;
    from: number | null;
    to: number | null;
}

interface OrganizationOption {
    id: number;
    name: string;
}

interface StakeholdersListProps {
    stakeholders: PaginatedStakeholders;
    filters: {
        search?: string;
        role?: string;
        organization_id?: string;
        influence?: string;
    };
    availableRoles: string[];
    availableOrganizations: OrganizationOption[];
}

export default function StakeholdersList({ stakeholders, filters, availableRoles, availableOrganizations }: StakeholdersListProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [role, setRole] = useState(filters.role || 'All');
    const [organizationId, setOrganizationId] = useState(filters.organization_id || 'All');
    const [influence, setInfluence] = useState(filters.influence || 'All');

    const [itemToDelete, setItemToDelete] = useState<Stakeholder | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const applyFilters = (overrides: Record<string, string> = {}) => {
        const query: Record<string, string> = {};
        const s = overrides.search !== undefined ? overrides.search : search;
        const r = overrides.role !== undefined ? overrides.role : role;
        const o = overrides.organization_id !== undefined ? overrides.organization_id : organizationId;
        const inf = overrides.influence !== undefined ? overrides.influence : influence;

        if (s.trim()) query.search = s.trim();
        if (r && r !== 'All') query.role = r;
        if (o && o !== 'All') query.organization_id = o;
        if (inf && inf !== 'All') query.influence = inf;

        router.get('/stakeholders', query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const handleReset = () => {
        setSearch('');
        setRole('All');
        setOrganizationId('All');
        setInfluence('All');
        router.get('/stakeholders', {}, { preserveState: true, replace: true });
    };

    const confirmDelete = () => {
        if (!itemToDelete) return;
        setIsDeleting(true);
        setServerError(null);

        router.delete(`/stakeholders/${itemToDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setItemToDelete(null);
                setIsDeleting(false);
            },
            onError: () => {
                setServerError('Помилка авторизації або видалення.');
                setIsDeleting(false);
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <AppLayout header={<h2 className="text-xl font-semibold text-gray-800">Каталог стейкхолдерів</h2>}>
            <Head title="Стейкхолдери" />

            <div className="py-8">
                <div className="stakeholder-directory-root">
                    <header className="stakeholder-page-header">
                        <div className="stakeholder-header-titles">
                            <h1 className="stakeholder-page-title">Стейкхолдери проєкту</h1>
                            <p className="stakeholder-page-subtitle">Всього записів у системі: <strong>{stakeholders.total}</strong></p>
                        </div>
                        <div className="stakeholder-header-actions">
                            <Link href="/stakeholders/create" className="stakeholder-btn stakeholder-btn-create">
                                Новий стейкхолдер
                            </Link>
                        </div>
                    </header>

                    {serverError && (
                        <div className="stakeholder-error-card">
                            <p>{serverError}</p>
                        </div>
                    )}

                    <div className="stakeholder-toolbar">
                        <form className="stakeholder-filters" onSubmit={handleSearch}>
                            <input
                                type="text"
                                className="stakeholder-filters-search"
                                placeholder="Пошук за ім'ям або email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            <select
                                className="stakeholder-filters-select"
                                value={role}
                                onChange={(e) => {
                                    setRole(e.target.value);
                                    applyFilters({ role: e.target.value });
                                }}
                            >
                                <option value="All">Усі ролі</option>
                                {availableRoles.map((r) => (
                                    <option key={r} value={r}>{r}</option>
                                ))}
                            </select>

                            <select
                                className="stakeholder-filters-select"
                                value={organizationId}
                                onChange={(e) => {
                                    setOrganizationId(e.target.value);
                                    applyFilters({ organization_id: e.target.value });
                                }}
                            >
                                <option value="All">Усі організації</option>
                                {availableOrganizations.map((o) => (
                                    <option key={o.id} value={o.id}>{o.name}</option>
                                ))}
                            </select>

                            <select
                                className="stakeholder-filters-select"
                                value={influence}
                                onChange={(e) => {
                                    setInfluence(e.target.value);
                                    applyFilters({ influence: e.target.value });
                                }}
                            >
                                <option value="All">Всі впливи</option>
                                <option value="1">1 — Дуже низький</option>
                                <option value="2">2 — Низький</option>
                                <option value="3">3 — Середній</option>
                                <option value="4">4 — Високий</option>
                                <option value="5">5 — Критичний</option>
                            </select>

                            <button type="submit" className="stakeholder-btn stakeholder-btn-create">Знайти</button>
                            <button type="button" onClick={handleReset} className="stakeholder-btn stakeholder-btn-edit">Скинути</button>
                        </form>
                    </div>

                    {stakeholders.data.length === 0 ? (
                        <div className="stakeholder-empty-state">
                            За вказаними фільтрами стейкхолдерів не знайдено.
                        </div>
                    ) : (
                        <table className="stakeholder-table">
                            <thead>
                            <tr className="stakeholder-table-head-row">
                                <th className="stakeholder-table-th">Ім'я та Email</th>
                                <th className="stakeholder-table-th">Організація</th>
                                <th className="stakeholder-table-th">Роль</th>
                                <th className="stakeholder-table-th">Вплив</th>
                                <th className="stakeholder-table-th">Куратор</th>
                                <th className="stakeholder-table-th stakeholder-table-th-actions">Дії</th>
                            </tr>
                            </thead>
                            <tbody>
                            {stakeholders.data.map((sh) => (
                                <tr key={sh.id} className="stakeholder-table-row">
                                    <td className="stakeholder-table-cell">
                                        <div className="stakeholder-cell-name">{sh.name}</div>
                                        <div className="stakeholder-cell-email">{sh.email}</div>
                                    </td>
                                    <td className="stakeholder-table-cell">{sh.organization}</td>
                                    <td className="stakeholder-table-cell font-medium text-blue-700">{sh.role}</td>
                                    <td className="stakeholder-table-cell">
                                        <span className="stakeholder-badge-influence">{sh.influence}</span>
                                    </td>
                                    <td className="stakeholder-table-cell text-sm text-gray-600">{sh.owner_name}</td>
                                    <td className="stakeholder-table-cell stakeholder-table-cell-actions">
                                        <Link href={`/stakeholders/${sh.id}`} className="stakeholder-btn stakeholder-btn-edit">
                                            Деталі &rarr;
                                        </Link>
                                        {sh.can.delete && (
                                            <button
                                                type="button"
                                                onClick={() => setItemToDelete(sh)}
                                                className="stakeholder-btn stakeholder-btn-delete"
                                            >
                                                Видалити
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}

                    {stakeholders.links.length > 0 && (
                        <nav className="stakeholder-pagination">
                            <span className="text-sm text-gray-500">
                                Показано {stakeholders.from || 0} - {stakeholders.to || 0} із {stakeholders.total}
                            </span>
                            <div className="stakeholder-pagination-links">
                                {stakeholders.links.map((link, idx) => link.url ? (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        preserveState
                                        preserveScroll
                                        className={`stakeholder-pagination-link ${link.active ? 'is-active' : ''}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ) : (
                                    <span
                                        key={idx}
                                        className="stakeholder-pagination-link is-disabled"
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </nav>
                    )}

                    {itemToDelete && (
                        <div className="stakeholder-modal-overlay">
                            <div className="stakeholder-modal-card">
                                <h3 className="font-bold text-lg text-gray-900">Видалення стейкхолдера</h3>
                                <p className="text-sm text-gray-600 mt-2">
                                    Ви справді бажаєте видалити <strong>{itemToDelete.name}</strong>? Усі пов'язані взаємодії також буде видалено.
                                </p>
                                <div className="stakeholder-modal-actions">
                                    <button
                                        type="button"
                                        disabled={isDeleting}
                                        onClick={() => setItemToDelete(null)}
                                        className="stakeholder-btn stakeholder-btn-edit"
                                    >
                                        Скасувати
                                    </button>
                                    <button
                                        type="button"
                                        disabled={isDeleting}
                                        onClick={confirmDelete}
                                        className="stakeholder-btn stakeholder-btn-delete"
                                    >
                                        {isDeleting ? 'Видалення...' : 'Підтвердити'}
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
