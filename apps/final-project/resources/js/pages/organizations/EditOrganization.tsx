import React, { FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

interface EditOrganizationProps {
    organization: {
        id: number;
        name: string;
        domain: string | null;
    };
}

export default function EditOrganization({ organization }: EditOrganizationProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: organization.name || '',
        domain: organization.domain || '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(`/organizations/${organization.id}`);
    };

    return (
        <AppLayout header={<h2 className="text-xl font-semibold text-gray-800">Редагування організації</h2>}>
            <Head title={`Редагувати — ${organization.name}`} />

            <div className="py-8">
                <div className="stakeholder-directory-root">
                    <header className="stakeholder-page-header">
                        <div className="stakeholder-header-titles">
                            <h1 className="stakeholder-page-title">Редагувати: {organization.name}</h1>
                        </div>
                        <Link href="/organizations" className="stakeholder-btn stakeholder-btn-edit">
                            &larr; Скасувати
                        </Link>
                    </header>

                    <form onSubmit={handleSubmit} className="stakeholder-form" noValidate>
                        <div className="form-field-group">
                            <label className="form-label" htmlFor="name">Назва організації:</label>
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
                            <label className="form-label" htmlFor="domain">Домен:</label>
                            <input
                                id="domain"
                                type="text"
                                className={`form-control-input ${errors.domain ? 'input-has-error' : ''}`}
                                value={data.domain}
                                onChange={(e) => setData('domain', e.target.value)}
                            />
                            {errors.domain && <div className="form-error-alert">{errors.domain}</div>}
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="btn-submit" disabled={processing}>
                                {processing ? 'Збереження...' : 'Оновити дані'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
