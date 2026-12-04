import React, { FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

interface EditInteractionProps {
    interaction: {
        id: number;
        stakeholder_id: number;
        type: string;
        occurred_at: string;
        summary: string;
    };
    interactionTypes: string[];
}

export default function EditInteraction({ interaction, interactionTypes }: EditInteractionProps) {
    const { data, setData, put, processing, errors } = useForm({
        type: interaction.type,
        occurred_at: interaction.occurred_at,
        summary: interaction.summary,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(`/interactions/${interaction.id}`);
    };

    return (
        <AppLayout header={<h2 className="text-xl font-semibold text-gray-800">Редагування взаємодії</h2>}>
            <Head title="Редагувати взаємодію" />

            <div className="py-8">
                <div className="stakeholder-directory-root">
                    <header className="stakeholder-page-header">
                        <div className="stakeholder-header-titles">
                            <h1 className="stakeholder-page-title">Редагувати запис комунікації</h1>
                        </div>
                        <Link href={`/stakeholders/${interaction.stakeholder_id}`} className="stakeholder-btn stakeholder-btn-edit">
                            &larr; Повернутися до стейкхолдера
                        </Link>
                    </header>

                    <form onSubmit={handleSubmit} className="stakeholder-form" noValidate>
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

                        <div className="form-field-group">
                            <label className="form-label" htmlFor="summary">Підсумки:</label>
                            <textarea
                                id="summary"
                                rows={4}
                                className={`form-control-input ${errors.summary ? 'input-has-error' : ''}`}
                                value={data.summary}
                                onChange={(e) => setData('summary', e.target.value)}
                            />
                            {errors.summary && <div className="form-error-alert">{errors.summary}</div>}
                        </div>

                        <div className="form-actions">
                            <button type="submit" disabled={processing} className="btn-submit">
                                {processing ? 'Збереження...' : 'Оновити запис'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
