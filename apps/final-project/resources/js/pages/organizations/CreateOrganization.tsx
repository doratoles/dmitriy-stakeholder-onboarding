import React, { FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

export default function CreateOrganization() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        domain: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/organizations');
    };

    return (
        <AppLayout header={<h2 className="text-xl font-semibold text-gray-800">Нова організація</h2>}>
            <Head title="Створити організацію" />

            <div className="py-8">
                <div className="stakeholder-directory-root">
                    <header className="stakeholder-page-header">
                        <div className="stakeholder-header-titles">
                            <h1 className="stakeholder-page-title">Створення організації</h1>
                        </div>
                        <Link href="/organizations" className="stakeholder-btn stakeholder-btn-edit">
                            &larr; До списку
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
                            <label className="form-label" htmlFor="domain">Корпоративний домен (наприклад, company.com):</label>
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
                                {processing ? 'Збереження...' : 'Зберегти організацію'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
