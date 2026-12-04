import React, { ReactNode } from 'react';
import type { PageProps } from '@inertiajs/core';
import { Link, usePage } from '@inertiajs/react';

export interface SharedUser {
    id: number;
    name: string;
    email: string;
}

export type SharedPageProps = PageProps & {
    auth: {
        user: SharedUser | null;
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    can?: {
        create_stakeholder?: boolean;
    };
};

interface AppLayoutProps {
    children: ReactNode;
    header?: ReactNode;
}

export default function AppLayout({ children, header }: AppLayoutProps) {
    const { auth, flash } = usePage<SharedPageProps>().props;

    return (
        <div className="min-h-screen bg-gray-100 text-gray-900">
            <nav className="border-b border-gray-200 bg-white shadow-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link href="/dashboard" className="text-lg font-bold tracking-tight text-blue-600 hover:text-blue-700">
                            Engagement Tracker
                        </Link>
                        <div className="flex items-center gap-4 text-sm font-medium">
                            <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">Дашборд</Link>
                            <Link href="/stakeholders" className="text-gray-600 hover:text-gray-900">Стейкхолдери</Link>
                            <Link href="/organizations" className="text-gray-600 hover:text-gray-900">Організації</Link>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {auth.user ? (
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-gray-600">
                                    Користувач: <strong className="text-gray-900">{auth.user.name}</strong>
                                </span>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Вийти
                                </Link>
                            </div>
                        ) : (
                            <Link href="/login" className="text-sm font-semibold text-blue-600 hover:underline">
                                Увійти
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white shadow-sm">
                    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            {flash?.success && (
                <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
                    <div role="status" className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 shadow-sm">
                        <span>{flash.success}</span>
                    </div>
                </div>
            )}

            {flash?.error && (
                <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
                    <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-sm">
                        <span>{flash.error}</span>
                    </div>
                </div>
            )}

            <main>{children}</main>
        </div>
    );
}
