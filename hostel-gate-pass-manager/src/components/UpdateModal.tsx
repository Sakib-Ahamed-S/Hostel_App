import React from 'react';
import { AppConfig } from '../types';
import { APP_VERSION_CODE, APP_VERSION_NAME } from '../appVersion';
import { C, S } from '../theme';
import { IconShield } from './Icons';

type Props = {
    config: AppConfig;
    mandatory: boolean;
    onDismiss: () => void;
};

export const UpdateModal = ({ config, mandatory, onDismiss }: Props) => (
    <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-modal-title"
        style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 17, 23, 0.72)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'max(20px, env(safe-area-inset-top, 0px)) 20px max(20px, env(safe-area-inset-bottom, 0px))',
        }}
    >
        <div
            style={{
                background: '#fff',
                borderRadius: 24,
                padding: '28px 22px 22px',
                width: '100%',
                maxWidth: 390,
                textAlign: 'center',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
            }}
        >
            <div
                aria-hidden="true"
                style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    margin: '0 auto',
                    background: mandatory ? C.amberSoft : C.orangeSoft,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <IconShield size={34} color={mandatory ? C.amber : C.orange} />
            </div>

            <div
                style={{
                    display: 'inline-block',
                    marginTop: 14,
                    padding: '4px 12px',
                    borderRadius: 999,
                    background: mandatory ? C.amberSoft : C.orangeSoft,
                    color: mandatory ? C.amber : '#b4492a',
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: 0.6,
                }}
            >
                {mandatory ? 'UPDATE REQUIRED' : 'UPDATE AVAILABLE'}
            </div>

            <h2 id="update-modal-title" style={{ fontSize: 22, fontWeight: 700, margin: '10px 0 8px', color: C.ink }}>
                {mandatory ? 'Please update My Poshtell' : 'New version available'}
            </h2>

            <p style={{ margin: '0 auto', maxWidth: 320, fontSize: 14, lineHeight: 1.5, color: C.muted }}>
                {config.updateMessage || 'A new version of My Poshtell is available. Please update to continue.'}
            </p>

            <div
                style={{
                    marginTop: 16,
                    padding: '10px 14px',
                    borderRadius: 14,
                    background: C.bg,
                    border: `1px solid ${C.line}`,
                    fontSize: 13,
                    color: C.muted,
                }}
            >
                Installed: <b style={{ color: C.ink }}>v{APP_VERSION_NAME} ({APP_VERSION_CODE})</b>
                {' \u2022 '}
                Latest: <b style={{ color: C.orange }}>v{config.latestVersionName || '?'} ({config.latestVersionCode})</b>
            </div>

            <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
                <a
                    href={config.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        ...S.btn,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textDecoration: 'none',
                    }}
                >
                    Update now
                </a>
                {!mandatory && (
                    <button
                        onClick={onDismiss}
                        style={{
                            ...S.btnOutline,
                            borderColor: '#aeb1c2',
                            color: C.muted,
                        }}
                    >
                        Later
                    </button>
                )}
            </div>
        </div>
    </div>
);
