import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { EcraEscuro, Entrar } from './Entrar';
import { sair, useSessao } from './sessao';
import { Avisos, Botao } from './ui';
import { Galeria, NovoAlbum } from './Galeria';
import { AlbumEditor } from './Album';
import { Noticias } from './Noticias';
import { NoticiaEditor } from './Noticia';
import { Loja } from './Loja';
import { ProdutoEditor } from './Produto';
import { Parceiros } from './Parceiros';
import { ParceiroEditor } from './Parceiro';
import { Mais } from './Mais';
import { Conteudo } from './Conteudo';

/**
 * Gestão do site pelo telemóvel (/adsromaoadmingestao). Sem ligações no site,
 * fora do sitemap e com noindex; quem protege é a conta, não o endereço.
 * Instala-se no ecrã principal com o manifesto próprio (public/gestao.webmanifest).
 */

/** Etiquetas da página enquanto a gestão está aberta; saem ao voltar ao site */
function useCabecaDaGestao() {
  useEffect(() => {
    const juntadas: HTMLElement[] = [];
    const juntar = (tag: 'meta' | 'link', atributos: Record<string, string>) => {
      const el = document.createElement(tag);
      Object.entries(atributos).forEach(([k, v]) => el.setAttribute(k, v));
      document.head.appendChild(el);
      juntadas.push(el);
    };
    juntar('meta', { name: 'robots', content: 'noindex, nofollow' });
    juntar('link', { rel: 'manifest', href: '/gestao.webmanifest' });
    juntar('link', { rel: 'apple-touch-icon', href: '/gestao/icone-180.png' });
    juntar('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
    juntar('meta', { name: 'mobile-web-app-capable', content: 'yes' });
    juntar('meta', { name: 'apple-mobile-web-app-title', content: 'Gestão ADSR' });
    juntar('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' });

    const tema = document.querySelector('meta[name="theme-color"]');
    const temaAntes = tema?.getAttribute('content');
    tema?.setAttribute('content', '#021A3C');
    const tituloAntes = document.title;
    document.title = 'Gestão ADSR';

    return () => {
      juntadas.forEach((el) => el.remove());
      if (tema && temaAntes) tema.setAttribute('content', temaAntes);
      document.title = tituloAntes;
    };
  }, []);
}

function Saida({ texto }: { texto: string }) {
  const [aSair, setASair] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  return (
    <>
      <Botao
        variante="contornoEscuro"
        className="w-full"
        aEsperar={aSair && 'A sair…'}
        onClick={async () => {
          setErro(null);
          setASair(true);
          const falhou = await sair();
          if (!falhou) return;
          setASair(false);
          setErro(falhou);
        }}
      >
        {texto}
      </Botao>
      {erro && (
        <p role="alert" className="text-[14.5px] leading-snug text-white/[0.82]">
          {erro}
        </p>
      )}
    </>
  );
}

export default function GestaoApp() {
  useCabecaDaGestao();
  const { sessao, acesso, verificarDeNovo } = useSessao();

  if (sessao === undefined || (sessao && acesso === 'a-verificar')) {
    return (
      <div role="status" aria-label="A abrir a gestão" className="grid min-h-[100dvh] place-items-center bg-navy-950">
        <img src="/gestao/icone-192.png" alt="" width={72} height={72} className="size-[72px] rounded-2xl" />
      </div>
    );
  }

  if (!sessao) return <Entrar />;

  if (acesso === 'nao') {
    return (
      <EcraEscuro titulo="Sem acesso">
        <p className="-mt-3 text-[16px] leading-relaxed text-white/[0.82]">
          Entraste como <strong className="font-semibold text-white">{sessao.user.email}</strong>, mas esta conta ainda não pode
          publicar no site. Pede à direção do clube que lhe dê acesso de gestor.
        </p>
        <div className="flex flex-col gap-3">
          <Botao onClick={verificarDeNovo}>Já tenho acesso</Botao>
          <Saida texto="Sair e entrar com outra conta" />
        </div>
      </EcraEscuro>
    );
  }

  if (typeof acesso === 'object') {
    return (
      <EcraEscuro titulo="Não deu para abrir">
        <p role="alert" className="-mt-3 text-[16px] leading-relaxed text-white/[0.82]">
          {acesso.erro}
        </p>
        <div className="flex flex-col gap-3">
          <Botao onClick={verificarDeNovo}>Tentar outra vez</Botao>
          <Saida texto="Sair" />
        </div>
      </EcraEscuro>
    );
  }

  return (
    <Avisos>
      <Routes>
        <Route index element={<Navigate to="galeria" replace />} />
        <Route path="galeria" element={<Galeria />} />
        <Route path="galeria/novo" element={<NovoAlbum />} />
        <Route path="galeria/:id" element={<AlbumEditor />} />
        <Route path="noticias" element={<Noticias />} />
        <Route path="noticias/nova" element={<NoticiaEditor />} />
        <Route path="noticias/:id" element={<NoticiaEditor />} />
        <Route path="loja" element={<Loja />} />
        <Route path="loja/nova" element={<ProdutoEditor />} />
        <Route path="loja/:id" element={<ProdutoEditor />} />
        <Route path="parceiros" element={<Parceiros />} />
        <Route path="parceiros/novo" element={<ParceiroEditor />} />
        <Route path="parceiros/:id" element={<ParceiroEditor />} />
        <Route path="mais" element={<Mais />} />
        <Route path="mais/:chave" element={<Conteudo />} />
        <Route path="*" element={<Navigate to="galeria" replace />} />
      </Routes>
    </Avisos>
  );
}
