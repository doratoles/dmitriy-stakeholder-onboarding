import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

interface OrganizationItem {
    id: number;
    name: string;
    domain: string | null;
    stakeholders_count: number;
}

interface OrganizationsListProps {
    organizations: {
        data: OrganizationItem[];
    };
}

export default function OrganizationsList({ organizations }: OrganizationsListProps) {
    const [itemToDelete, setItemToDelete] = useState<OrganizationItem | null>(null);

    const confirmDelete = () => {
        if (!itemToDelete) return;
        router.delete(`/organizations/${itemToDelete.id}`, {
            onSuccess: () => setItemToDelete(null),
        });
    };

    return (
        <AppLayout header={<h2 className="text-xl font-semibold text-gray-800">Організації</h2>}>
            <Head title="Організації" />

            <div className="py-8">
                <div className="stakeholder-directory-root">
                    <header className="stakeholder-page-header">
                        <div className="stakeholder-header-titles">
                            <h1 className="stakeholder-page-title">Список організацій</h1>
                            <p className="stakeholder-page-subtitle">Партнери, клієнти та зовнішні компанії</p>
                        </div>
                        <div className="stakeholder-header-actions">
                            <Link href="/organizations/create" className="stakeholder-btn stakeholder-btn-create">
                                Додати організацію
                            </Link>
                        </div>
                    </header>

                    {organizations.data.length === 0 ? (
                        <div className="stakeholder-empty-state">Жодної організації ще не створено.</div>
                    ) : (
                        <table className="stakeholder-table">
                            <thead>
                            <tr className="stakeholder-table-head-row">
                                <th className="stakeholder-table-th">Назва</th>
                                <th className="stakeholder-table-th">Домен</th>
                                <th className="stakeholder-table-th">Стейкхолдери</th>
                                <th className="stakeholder-table-th stakeholder-table-th-actions">Дії</th>
                            </tr>
                            </thead>
                            <tbody>
                            {organizations.data.map((org) => (
                                <tr key={org.id} className="stakeholder-table-row">
                                    <td className="stakeholder-table-cell font-semibold">{org.name}</td>
                                    <td className="stakeholder-table-cell text-gray-500">{org.domain || '—'}</td>
                                    <td className="stakeholder-table-cell">
                                        <span className="stakeholder-badge-influence">{org.stakeholders_count} осіб</span>
                                    </td>
                                    <td className="stakeholder-table-cell stakeholder-table-cell-actions">
                                        <Link href={`/organizations/${org.id}/edit`} className="stakeholder-btn stakeholder-btn-edit">
                                            Редагувати
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setItemToDelete(org)}
                                            className="stakeholder-btn stakeholder-btn-delete"
                                        >
                                            Видалити
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}

                    {itemToDelete && (
                        <div className="stakeholder-modal-overlay">
                            <div className="stakeholder-modal-card">
                                <h3 className="font-bold text-lg text-gray-900">Підтвердження видалення</h3>
                                <p className="text-sm text-gray-600 mt-2">
                                    Ви справді бажаєте видалити організацію <strong>{itemToDelete.name}</strong>? Це каскадно видалить усіх пов'язаних стейкхолдерів.
                                </p>
                                <div className="stakeholder-modal-actions">
                                    <button type="button" onClick={() => setItemToDelete(null)} className="stakeholder-btn stakeholder-btn-edit">
                                        Скасувати
                                    </button>
                                    <button type="button" onClick={confirmDelete} className="stakeholder-btn stakeholder-btn-delete">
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
