# Arquitetura

O site continua no GitHub Pages. O Supabase (proposta) cuida de login, banco e arquivos.

```mermaid
flowchart LR
  P[Pessoa no navegador] --> S[Site no GitHub Pages]
  S --> A[Supabase Auth<br>contas]
  S --> B[(PostgreSQL<br>com RLS)]
  S --> V[Storage<br>vídeos e imagens]
  S -.depois.-> M[Mercado Pago]
```

## Mapa de telas

```mermaid
flowchart TD
  I[Início] --> SE[Série]
  F[Filtrar] --> SE
  FE[Feed] --> SE
  R[Rankings] --> SE
  C[Canais] --> CA[Canal] --> SE
  SA[Salvos] --> SE
  PE[Perfil]
  CR[Área do criador] --> MC[Meu canal]
  CR --> D[Dashboard]
  CR --> PO[Postar]
```

## Publicar um episódio

```mermaid
sequenceDiagram
  actor C as Criador
  participant S as Site
  participant B as Supabase
  C->>S: Escolhe série e vídeo
  S->>B: Envia o arquivo
  B->>B: Confere permissão e tamanho
  B-->>S: Endereço do vídeo
  S->>B: Grava o episódio
  S-->>C: Episódio publicado
```

## Ligação com o código atual
`js/app.js` já reserva a variável `REAL` (hoje `null`) para os dados do servidor: contagens, identificação da conta e envio de vídeos. O login de demonstração precisará ser substituído pelo Supabase Auth.
