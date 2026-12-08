import { Navigate, Routes, Route, useLocation, useNavigate as useRouterNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { DataProvider } from '@/context/DataContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CookieConsent } from '@/components/CookieConsent';
import { MaintenancePage } from '@/components/MaintenancePage';
import { FimDoArranque, LoadingScreen, fecharArranque, primeiraEntrada } from '@/components/LoadingScreen';
import { getPageRoute } from '@/lib/routes';

// Pages — lazy loaded para reduzir o bundle inicial
const HomePage         = lazy(() => import('@/components/HomePage').then(m => ({ default: m.HomePage })));
const ClubPage         = lazy(() => import('@/components/ClubPage').then(m => ({ default: m.ClubPage })));
const TeamsPage        = lazy(() => import('@/components/TeamsPage').then(m => ({ default: m.TeamsPage })));
const RegistrationPage = lazy(() => import('@/components/RegistrationPage').then(m => ({ default: m.RegistrationPage })));
const MembershipPage   = lazy(() => import('@/components/MembershipPage').then(m => ({ default: m.MembershipPage })));
const SponsorsPage     = lazy(() => import('@/components/SponsorsPage').then(m => ({ default: m.SponsorsPage })));
const GalleryPage      = lazy(() => import('@/components/GalleryPage').then(m => ({ default: m.GalleryPage })));
const AlbumDetailWrapper = lazy(() => import('@/pages/AlbumDetailWrapper').then(m => ({ default: m.AlbumDetailWrapper })));
const NewsPage         = lazy(() => import('@/components/NewsPage').then(m => ({ default: m.NewsPage })));
const NewsDetailWrapper = lazy(() => import('@/pages/NewsDetailWrapper').then(m => ({ default: m.NewsDetailWrapper })));
const ContactsPage     = lazy(() => import('@/components/ContactsPage').then(m => ({ default: m.ContactsPage })));
const StorePage        = lazy(() => import('@/components/StorePage').then(m => ({ default: m.StorePage })));
const PrivacyPolicyPage = lazy(() => import('@/components/PrivacyPolicyPage').then(m => ({ default: m.PrivacyPolicyPage })));
const TermsPage        = lazy(() => import('@/components/TermsPage').then(m => ({ default: m.TermsPage })));
const AdsRCupPage      = lazy(() => import('@/pages/AdsRCupPage').then(m => ({ default: m.AdsRCupPage })));
const CookiePolicyPage = lazy(() => import('@/components/CookiePolicyPage').then(m => ({ default: m.CookiePolicyPage })));
const GestaoApp        = lazy(() => import('@/gestao/GestaoApp'));

// ══════════════════════════════════════════════════════════
//  MODO MANUTENÇÃO — Alterar para false para desativar
// ══════════════════════════════════════════════════════════
const MAINTENANCE_MODE = false;



function AppShell() {
  const [maintenanceActive, setMaintenanceActive] = useState(MAINTENANCE_MODE);
  const location = useLocation();
  const routerNavigate = useRouterNavigate();

  const navigate = useCallback((page: string, id?: number) => {
    const route = getPageRoute(page, id);
    window.scrollTo(0, 0);
    routerNavigate(route);
  }, [routerNavigate]);

  const pathname = location.pathname;
  const isMaintenance = pathname === '/manutencao';
  const isGestao = pathname === '/adsromaoadmingestao' || pathname.startsWith('/adsromaoadmingestao/');

  // Ecrã de entrada: só na primeira vez que o site abre nesta aba, e nunca na manutenção
  const [entrada, setEntrada] = useState(() => !MAINTENANCE_MODE && !isMaintenance && primeiraEntrada());
  const fimEntrada = useCallback(() => setEntrada(false), []);

  // A manutenção não passa pelo Suspense das páginas: o arranque fecha logo
  const semPaginas = isMaintenance || maintenanceActive;
  useEffect(() => {
    if (semPaginas) fecharArranque();
  }, [semPaginas]);

  // Desliga a restauração de scroll do browser — nós controlamos a posição.
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Cada rota abre sempre no topo, independentemente de como se navegou
  // (links, botão voltar/avançar, navegação programática). Com âncora
  // (/clube#estadio), desce até ela; as páginas carregam em lazy, por isso
  // espera pelo elemento até 2 s antes de desistir.
  const hash = location.hash;
  useEffect(() => {
    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      // «%» mal formado no endereço: procura o id tal como vem
    }
    if (!id) {
      window.scrollTo(0, 0);
      return;
    }
    let tentativas = 0;
    let timer = 0;
    const procurar = () => {
      const alvo = document.getElementById(id);
      if (alvo) alvo.scrollIntoView({ block: 'start' });
      else if (tentativas++ < 40) timer = window.setTimeout(procurar, 50);
    };
    procurar();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  // Handler para quando o countdown terminar e o site for lançado
  const handleSiteLaunch = useCallback(() => {
    setMaintenanceActive(false);
    routerNavigate('/');
  }, [routerNavigate]);



  // Modo manutenção ativo — mostrar coming soon em todas as páginas (exceto a gestão)
  if (maintenanceActive && !isGestao) {
    return <MaintenancePage onLaunch={handleSiteLaunch} />;
  }

  if (isMaintenance) {
    return <MaintenancePage onLaunch={handleSiteLaunch} />;
  }

  // Gestão pelo telemóvel: ecrã próprio, sem a navegação nem o rodapé do site
  if (isGestao) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-navy-950" />}>
        <Routes>
          <Route path="/adsromaoadmingestao/*" element={<GestaoApp />} />
        </Routes>
        <FimDoArranque />
      </Suspense>
    );
  }

  const activePage = pathname === '/' ? 'home' : pathname.slice(1).split('/')[0];

  return (
    <>
    <div className="min-h-screen font-sans bg-gray-50 animate-fade-in">

      <div className="relative z-[10]">
      <Navbar activePage={activePage} />
      <main>
        {/* Sem ecrã entre páginas: a navegação é uma transição (main.tsx) e, na primeira entrada, o #arranque cobre a espera */}
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<HomePage onNavigate={navigate} />} />
            <Route path="/clube" element={<ClubPage />} />
            <Route path="/equipas" element={<TeamsPage />} />
            <Route path="/equipas/:escalao" element={<TeamsPage />} />
            <Route path="/inscricoes" element={<RegistrationPage />} />
            <Route path="/socios" element={<MembershipPage />} />
            <Route path="/patrocinadores" element={<SponsorsPage />} />
            <Route path="/galeria" element={<GalleryPage onNavigate={navigate} />} />
            <Route path="/galeria/:id" element={<AlbumDetailWrapper onNavigate={navigate} />} />
            <Route path="/noticias" element={<NewsPage onNavigate={navigate} />} />
            <Route path="/noticias/:id" element={<NewsDetailWrapper onNavigate={navigate} />} />
            <Route path="/contactos" element={<ContactsPage />} />
            <Route path="/loja" element={<StorePage />} />
            <Route path="/privacidade" element={<PrivacyPolicyPage />} />
            <Route path="/termos" element={<TermsPage />} />
            <Route path="/cookies" element={<CookiePolicyPage />} />
            {/* As votações acabaram: quem traz uma ligação antiga vai para o início */}
            <Route path="/votacao" element={<Navigate to="/" replace />} />
            <Route path="/adsr-cup" element={<AdsRCupPage />} />
          </Routes>
          <FimDoArranque />
        </Suspense>
      </main>

      <Footer />
      <CookieConsent />
      </div>
    </div>
    {entrada && <LoadingScreen onFim={fimEntrada} />}
    </>
  );
}

export default function App() {
  return (
    <DataProvider>
      <AppShell />
    </DataProvider>
  );
}
