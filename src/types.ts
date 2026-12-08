
export interface MatchResult {
  id: number;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  category: string; // e.g., "Seniores", "Sub-19"
  status: 'Finalizado' | 'Em Breve' | 'Ao Vivo';
  location: 'Casa' | 'Fora';
  logoHome?: string;
  logoAway?: string;
  date?: string;      // Novo campo
  time?: string;      // Novo campo
  competition?: string; // Novo campo (ex: Campeonato Distrital)
}

export interface NewsItem {
  id: number;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  imageUrl: string;
  content?: string;
  contentImageUrl?: string;
  /** Fotografias seguintes à capa (notícias publicadas pela gestão) */
  images?: string[];
}

export interface Photo {
  id: number;
  url: string;
  thumbnail?: string;
  caption?: string;
}

export interface Album {
  id: number;
  title: string;
  subtitle: string;
  date: string;
  coverImage: string;
  photos: Photo[];
}

export interface Product {
  id: number;
  name: string;
  category: 'OFICIAL' | 'TREINO' | 'CASUAL' | 'ACESSÓRIOS';
  price: string;
  imageUrl: string;
  isNew?: boolean;
  sizes?: string[];
  /** Todas as fotografias, a primeira igual a imageUrl (peças da gestão) */
  images?: string[];
  soldOut?: boolean;
}

export interface CartItem extends Product {
  cartId: string;
  selectedSize: string;
  quantity: number;
}

export interface Sponsor {
  id: number;
  name: string;
  imageUrl?: string; // usually an image
  category: string;
}

export interface SquadMember {
  id: number;
  name: string;
  role: string;
  image: string;
  number?: number;
  isTeamPhoto?: boolean;
  isPromoCard?: boolean;
}

export interface SquadSection {
  title: string;
  members: SquadMember[];
}
