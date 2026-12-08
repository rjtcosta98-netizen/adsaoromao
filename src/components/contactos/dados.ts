// Contactos do clube: os mesmos do rodapé e da página antiga de contactos
export const TELEFONE = '968 966 375';
export const TEL_HREF = 'tel:+351968966375';
export const EMAIL = 'geral@adsaoromao.pt';
export const MAIL_HREF = `mailto:${EMAIL}`;

export const MORADA = { rua: 'Praça de São Pedro, Nº1 A', postal: '6270-287 São Romão' };

export const HORARIO = { semana: '18:00–20:00', sabado: '10:00–12:30' };

// Mapa da página antiga; o botão abre o mesmo ponto no Google Maps
export const MAPA_EMBED =
  'https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d759.6013841038165!2d-7.712566432018895!3d40.39986605174226!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1spt-PT!2spt!4v1773752396988!5m2!1spt-PT!2spt';
export const MAPA_LINK = 'https://www.google.com/maps/search/?api=1&query=40.39986605174226,-7.712566432018895';

export const mailPara = (assunto: string) => `${MAIL_HREF}?subject=${encodeURIComponent(assunto)}`;
