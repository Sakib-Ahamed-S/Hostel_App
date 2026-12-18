import React, { useCallback, useEffect, useState } from 'react';
import { GatePass, Student } from './types';
import { errorMessage, loadPasses, loadSavedStudent, savePass, saveStudent } from './store';
import { S } from './theme';
import { SignIn } from './components/SignIn';
import { Home } from './components/Home';
import { Requests } from './components/Requests';
import { NewRequest } from './components/NewRequest';
import { PassDetail } from './components/PassDetail';
import { Profile } from './components/Profile';
import { BottomNav, NavId } from './components/BottomNav';
import { C } from './theme';

type Screen = { name: 'tab' } | { name: 'new' } | { name: 'detail'; id: string };

const App = () => {
    const [student, setStudent] = useState<Student | null>(() => loadSavedStudent());
    const [nav, setNav] = useState<NavId>('home');
    const [screen, setScreen] = useState<Screen>({ name: 'tab' });
    const [passes, setPasses] = useState<GatePass[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const refresh = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            setPasses(await loadPasses());
        } catch (e) {
            setError(errorMessage(e));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const upsert = (p: GatePass) =>
        setPasses((prev) => [p, ...prev.filter((x) => x.id !== p.id)].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));

    const persist = async (p: GatePass) => {
        await savePass(p);
        upsert(p);
    };

    const signIn = (s: Student) => {
        saveStudent(s);
        setStudent(s);
        setNav('home');
        setScreen({ name: 'tab' });
    };

    const signOut = () => {
        saveStudent(null);
        setStudent(null);
    };

    const goTab = (n: NavId) => {
        setNav(n);
        setScreen({ name: 'tab' });
    };

    if (!student) {
        return (
            <div style={S.shell}>
                <div style={S.phone}>
                    <SignIn onSignIn={signIn} />
                </div>
            </div>
        );
    }

    const mine = passes.filter((p) => p.studentId === student.id);
    const detail = screen.name === 'detail' ? mine.find((p) => p.id === screen.id) : undefined;

    let body: React.ReactNode;
    if (loading) {
        body = <p style={{ ...S.muted, padding: 24 }}>Loading your passes...</p>;
    } else if (screen.name === 'new') {
        body = (
            <NewRequest
                student={student}
                onBack={() => setScreen({ name: 'tab' })}
                onSubmit={async (p) => {
                    await persist(p);
                    setNav('book');
                    setScreen({ name: 'detail', id: p.id });
                }}
            />
        );
    } else if (screen.name === 'detail' && detail) {
        body = <PassDetail pass={detail} onBack={() => setScreen({ name: 'tab' })} onUpdate={persist} />;
    } else if (nav === 'home') {
        body = <Home student={student} passes={mine} onGatePass={() => goTab('book')} />;
    } else if (nav === 'book') {
        body = <Requests passes={mine} onOpen={(p) => setScreen({ name: 'detail', id: p.id })} onNew={() => setScreen({ name: 'new' })} />;
    } else if (nav === 'payments') {
        body = (
            <div style={S.scroll}>
                <div style={{ padding: '20px 16px 0' }}>
                    <h1 style={S.h1}>Payments</h1>
                </div>
                <div style={{ ...S.pad, marginTop: 16 }}>
                    <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 28 }}>No payments due right now.</div>
                </div>
            </div>
        );
    } else {
        body = <Profile student={student} onSignOut={signOut} />;
    }

    return (
        <div style={S.shell}>
            <div style={S.phone}>
                {error && (
                    <div role="alert" style={{ margin: 12, padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span>{error}</span>
                        <button style={{ border: `1px solid ${C.red}`, background: '#fff', color: C.red, borderRadius: 999, padding: '4px 14px', cursor: 'pointer', fontFamily: 'inherit' }} onClick={refresh}>
                            Retry
                        </button>
                    </div>
                )}
                {body}
                {screen.name === 'tab' && <BottomNav active={nav} onChange={goTab} />}
            </div>
        </div>
    );
};

export default App;
