/* Configuração do app. A licença só é conferida pela internet quando o app está no site oficial. */
const NOME = {app: 'Desafio 21 Dias', marca: 'Produtivamente', autor: 'Kleber Fernandes'};
const LICENCA = {
  // Endereço do Apps Script "Desafio 21 Dias: licenças". Vazio = modo prévia (aceita qualquer CPF válido).
  url: /(^|\.)eusouprodutivamente\.com\.br$/.test(location.hostname) ? 'https://script.google.com/macros/s/AKfycbyllSRN6kuriXApQ7Mg2OCV75_LhKmemE3H6oTDCclT6XgNEoaYg9x2QcY5Xq09ZKofwg/exec' : '',
  suporte: 'https://wa.me/5584994174808',
  aparelhos: 2
};
