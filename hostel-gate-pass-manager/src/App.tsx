import React, { useCallback, useEffect, useState } from 'react';
import { AppConfig, Complaint, ComplaintCategory, GatePass, Notice, PaymentTxn, Student, VisitorPass } from './types';
import {
    adminSignOut,
    errorMessage,
    hasAdminSession,
    loadAppConfig,
    loadComplaints,
    loadNotices,
    loadPasses,
    loadSessionStudentId,
    loadStudentById,
    loadVisitorPasses,
    saveComplaint,
    savePass,
    saveSessionStudentId,
    saveStudentRecord,
    saveVisitorPass,
    seedDemoDataIfNeeded,
    subscribeToTables,
} from './store';
import { APP_VERSION_CODE, isNativeMobileApp } from './appVersion';
import { C, S } from './theme';
import { SignIn } from './components/SignIn';
import { AdminLogin } from './components/AdminLogin';
import { AdminPanel } from './components/AdminPanel';
import { Home } from './components/Home';
import { Requests, RequestsTab } from './components/Requests';
import { NewRequest } from './components/NewRequest';
import { NewComplaint } from './components/NewComplaint';
import { VisitorPassForm } from './components/VisitorPassForm';
import { PassDetail } from './components/PassDetail';
import { Profile } from './components/Profile';
import { Payments } from './components/Payments';
import { PaymentReceipt } from './components/PaymentReceipt';
import { QuickActions, QuickActionId } from './components/QuickActions';
import { RoomDetails } from './components/RoomDetails';
import { Notices } from './components/Notices';
import { SupportOffice } from './components/SupportOffice';
import { EmergencySos } from './components/EmergencySos';
import { Laundry } from './components/Laundry';
import { Legal } from './components/Legal';
import { Settings } from './components/Settings';
import { MessMenu } from './components/MessMenu';
import { BottomNav, NavId } from './components/BottomNav';
import { UpdateModal } from './components/UpdateModal';

type Screen =
    | { name: 'tab' }
    | { name: 'new' }
    | { name: 'newComplaint'; initialCategory?: ComplaintCategory }
    | { name: 'newVisitor' }
    | { name: 'detail'; id: string }
    | { name: 'laundry' }
    | { name: 'settings' }
    | { name: 'legal' }
    | { name: 'messMenu' }
    | { name: 'quickActions' }
    | { name: 'roomDetails' }
    | { name: 'notices' }
    | { name: 'support' }
    | { name: 'emergency' }
    | { name: 'receipt'; txn: PaymentTxn };

type AuthView = 'signIn' | 'adminLogin' | 'admin';

const App = () => {
    const [student, setStudent] = useState<Student | null>(null);
    const [authView, setAuthView] = useState<AuthView>('signIn');
    const [bootstrapped, setBootstrapped] = useState(false);
    const [nav, setNav] = useState<NavId>('home');
    const [screen, setScreen] = useState<Screen>({ name: 'tab' });
    const [requestsTab, setRequestsTab] = useState<RequestsTab>('gatepass');
    const [passes, setPasses] = useState<GatePass[]>([]);
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [visitorPasses, setVisitorPasses] = useState<VisitorPass[]>([]);
    const [notices, setNotices] = useState<Notice[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
    const [dismissedUpdateCode, setDismissedUpdateCode] = useState<number>(0);

    const refresh = useCallback(async (silent = false) => {
        if (!silent) {
            setLoading(true);
            setError('');
        }
        try {
            const sessionId = loadSessionStudentId();
            const [p, c, v, freshStudent, cfg, n] = await Promise.all([
                loadPasses(),
                loadComplaints(),
                loadVisitorPasses(),
                sessionId ? loadStudentById(sessionId).catch(() => null) : Promise.resolve(null),
                loadAppConfig(),
                loadNotices(),
            ]);
            setPasses(p);
            setComplaints(c);
            setVisitorPasses(v);
            setNotices(n);
            if (freshStudent) setStudent(freshStudent);
            if (cfg) setAppConfig(cfg);
        } catch (e) {
            if (!silent) setError(errorMessage(e));
        } finally {
            if (!silent) setLoading(false);
        }
    }, []);

    useEffect(() => {
        (async () => {
            await seedDemoDataIfNeeded();
            const sessionId = loadSessionStudentId();
            if (sessionId) {
                try {
                    const found = await loadStudentById(sessionId);
                    if (found) setStudent(found);
                } catch {
                    /* ignore: the student will sign in again */
                }
            }
            setBootstrapped(true);
            await refresh();
        })();
        return subscribeToTables('student-app-sync', ['gate_passes', 'complaints', 'visitor_passes', 'students', 'app_config', 'notices', 'manual_roommates'], () => {
            void refresh(true);
        });
    }, [refresh]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [nav, screen, authView]);

    const upsertPass = (p: GatePass) =>
        setPasses((prev) => [p, ...prev.filter((x) => x.id !== p.id)].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    const upsertComplaint = (c: Complaint) =>
        setComplaints((prev) => [c, ...prev.filter((x) => x.id !== c.id)].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    const upsertVisitor = (v: VisitorPass) =>
        setVisitorPasses((prev) => [v, ...prev.filter((x) => x.id !== v.id)].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));

    const persistPass = async (p: GatePass) => {
        await savePass(p);
        upsertPass(p);
    };
    const persistComplaint = async (c: Complaint) => {
        await saveComplaint(c);
        upsertComplaint(c);
    };
    const persistVisitor = async (v: VisitorPass) => {
        await saveVisitorPass(v);
        upsertVisitor(v);
    };

    const signIn = (s: Student) => {
        saveSessionStudentId(s.id);
        setStudent(s);
        setNav('home');
        setScreen({ name: 'tab' });
    };

    const signOut = () => {
        saveSessionStudentId(null);
        setStudent(null);
        setAuthView('signIn');
    };

    const updateStudent = async (s: Student) => {
        await saveStudentRecord(s);
        setStudent(s);
    };

    const goTab = (n: NavId) => {
        setNav(n);
        setScreen({ name: 'tab' });
    };

    const goRequestsTab = (t: RequestsTab) => {
        setRequestsTab(t);
        setNav('book');
        setScreen({ name: 'tab' });
    };

    if (!bootstrapped) {
        return (
            <div className="app-shell" style={S.shell}>
                <div className="app-phone" style={S.phone}>
                    <p style={{ ...S.muted, padding: 'calc(24px + env(safe-area-inset-top, 0px)) 24px 24px' }}>Loading...</p>
                </div>
            </div>
        );
    }

    if (authView === 'admin') {
        const signOutAdmin = () => {
            void adminSignOut();
            setAuthView('signIn');
        };
        return (
            <div className="app-shell" style={S.shell}>
                <div className="app-phone" style={S.phone}>
                    <AdminPanel onBack={() => setAuthView('signIn')} onSignOut={signOutAdmin} />
                </div>
            </div>
        );
    }

    const nativeApp = isNativeMobileApp();
    const needsMandatoryUpdate = Boolean(nativeApp && appConfig && APP_VERSION_CODE < appConfig.minVersionCode);
    const needsOptionalUpdate = Boolean(
        nativeApp &&
            appConfig &&
            !needsMandatoryUpdate &&
            APP_VERSION_CODE < appConfig.latestVersionCode &&
            dismissedUpdateCode < appConfig.latestVersionCode
    );
    const updateModal =
        appConfig && (needsMandatoryUpdate || needsOptionalUpdate) ? (
            <UpdateModal
                config={appConfig}
                mandatory={needsMandatoryUpdate}
                onDismiss={() => setDismissedUpdateCode(appConfig.latestVersionCode)}
            />
        ) : null;

    if (!student) {
        return (
            <div className="app-shell" style={S.shell}>
                <div className="app-phone" style={S.phone}>
                    {authView === 'adminLogin' ? (
                        <AdminLogin onBack={() => setAuthView('signIn')} onSuccess={() => setAuthView('admin')} />
                    ) : (
                        <>
                            <SignIn onSignIn={signIn} onAdmin={() => setAuthView(hasAdminSession() ? 'admin' : 'adminLogin')} />
                            {updateModal}
                        </>
                    )}
                </div>
            </div>
        );
    }

    const mine = passes.filter((p) => p.studentId === student.id);
    const myComplaints = complaints.filter((c) => c.studentId === student.id);
    const myVisitors = visitorPasses.filter((v) => v.studentId === student.id);
    const detail = screen.name === 'detail' ? mine.find((p) => p.id === screen.id) : undefined;

    let body: React.ReactNode;
    if (loading) {
        body = <p style={{ ...S.muted, padding: 24 }}>Loading your requests...</p>;
    } else if (screen.name === 'new') {
        body = (
            <NewRequest
                student={student}
                onBack={() => setScreen({ name: 'tab' })}
                onSubmit={async (p) => {
                    await persistPass(p);
                    setRequestsTab('gatepass');
                    setNav('book');
                    setScreen({ name: 'detail', id: p.id });
                }}
            />
        );
    } else if (screen.name === 'newComplaint') {
        body = (
            <NewComplaint
                student={student}
                initialCategory={screen.initialCategory}
                onBack={() => setScreen({ name: 'tab' })}
                onSubmit={async (c) => {
                    await persistComplaint(c);
                    setRequestsTab('complaints');
                    setNav('book');
                    setScreen({ name: 'tab' });
                }}
            />
        );
    } else if (screen.name === 'newVisitor') {
        body = (
            <VisitorPassForm
                student={student}
                onBack={() => setScreen({ name: 'tab' })}
                onSubmit={async (v) => {
                    await persistVisitor(v);
                    setRequestsTab('visitors');
                    setNav('book');
                    setScreen({ name: 'tab' });
                }}
            />
        );
    } else if (screen.name === 'detail' && detail) {
        body = <PassDetail pass={detail} onBack={() => setScreen({ name: 'tab' })} onUpdate={persistPass} />;
    } else if (screen.name === 'laundry') {
        body = <Laundry student={student} onBack={() => setScreen({ name: 'tab' })} />;
    } else if (screen.name === 'legal') {
        body = <Legal onBack={() => setScreen({ name: 'tab' })} />;
    } else if (screen.name === 'settings') {
        body = <Settings student={student} onBack={() => setScreen({ name: 'tab' })} onUpdateStudent={updateStudent} />;
    } else if (screen.name === 'messMenu') {
        body = <MessMenu onBack={() => setScreen({ name: 'tab' })} initialDayIndex={new Date().getDay()} />;
    } else if (screen.name === 'roomDetails') {
        body = <RoomDetails student={student} onBack={() => setScreen({ name: 'tab' })} />;
    } else if (screen.name === 'notices') {
        body = <Notices notices={notices} onBack={() => setScreen({ name: 'tab' })} />;
    } else if (screen.name === 'support') {
        body = <SupportOffice onBack={() => setScreen({ name: 'tab' })} />;
    } else if (screen.name === 'emergency') {
        body = <EmergencySos student={student} onBack={() => setScreen({ name: 'tab' })} />;
    } else if (screen.name === 'receipt') {
        body = <PaymentReceipt txn={screen.txn} student={student} onBack={() => setScreen({ name: 'tab' })} />;
    } else if (screen.name === 'quickActions') {
        const handleQuickAction = (id: QuickActionId) => {
            if (id === 'complaint') goRequestsTab('complaints');
            else if (id === 'messMenu') setScreen({ name: 'messMenu' });
            else if (id === 'payments') goTab('payments');
            else if (id === 'gatePass') goRequestsTab('gatepass');
            else if (id === 'roomDetails') setScreen({ name: 'roomDetails' });
            else if (id === 'notices') setScreen({ name: 'notices' });
            else if (id === 'visitor') goRequestsTab('visitors');
            else if (id === 'housekeeping') setScreen({ name: 'newComplaint', initialCategory: 'Housekeeping' });
            else if (id === 'support') setScreen({ name: 'support' });
            else if (id === 'emergency') setScreen({ name: 'emergency' });
        };
        body = <QuickActions onBack={() => setScreen({ name: 'tab' })} onSelect={handleQuickAction} />;
    } else if (nav === 'home') {
        body = (
            <Home
                student={student}
                passes={mine}
                notices={notices}
                onGatePass={() => goRequestsTab('gatepass')}
                onComplaint={() => goRequestsTab('complaints')}
                onVisitor={() => goRequestsTab('visitors')}
                onLaundry={() => setScreen({ name: 'laundry' })}
                onViewMenu={() => setScreen({ name: 'messMenu' })}
                onViewRoomDetails={() => setScreen({ name: 'roomDetails' })}
                onSeeAllActions={() => setScreen({ name: 'quickActions' })}
                onOpenNotices={() => setScreen({ name: 'notices' })}
            />
        );
    } else if (nav === 'book') {
        body = (
            <Requests
                key={requestsTab}
                initialTab={requestsTab}
                passes={mine}
                complaints={myComplaints}
                visitorPasses={myVisitors}
                onOpenGatePass={(p) => setScreen({ name: 'detail', id: p.id })}
                onNewGatePass={() => setScreen({ name: 'new' })}
                onNewComplaint={() => setScreen({ name: 'newComplaint' })}
                onNewVisitor={() => setScreen({ name: 'newVisitor' })}
                onAdvanceComplaint={persistComplaint}
                onAdvanceVisitor={persistVisitor}
            />
        );
    } else if (nav === 'payments') {
        body = <Payments student={student} onOpenReceipt={(txn) => setScreen({ name: 'receipt', txn })} />;
    } else {
        body = (
            <Profile
                student={student}
                onSignOut={signOut}
                onUpdateStudent={updateStudent}
                onOpenPayments={() => goTab('payments')}
                onOpenLaundry={() => setScreen({ name: 'laundry' })}
                onOpenSettings={() => setScreen({ name: 'settings' })}
                onOpenLegal={() => setScreen({ name: 'legal' })}
            />
        );
    }

    const showNav = screen.name === 'tab';

    return (
        <div className="app-shell" style={S.shell}>
            <div className="app-phone" style={S.phone}>
                {error && (
                    <div role="alert" style={{ margin: 12, padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span>{error}</span>
                        <button style={{ border: `1px solid ${C.red}`, background: '#fff', color: C.red, borderRadius: 999, padding: '4px 14px', cursor: 'pointer', fontFamily: 'inherit' }} onClick={() => refresh()}>
                            Retry
                        </button>
                    </div>
                )}
                {body}
                {showNav && <BottomNav active={nav} onChange={goTab} />}
                {updateModal}
            </div>
        </div>
    );
};

export default App;
