# Banco de dados (proposta)

```mermaid
erDiagram
  PERFIL ||--o| CANAL : possui
  CANAL ||--o{ SERIE : publica
  SERIE ||--o{ EPISODIO : tem
  CANAL ||--o{ PREVIA : posta
  PERFIL ||--o{ CURTIDA : faz
  SERIE ||--o{ CURTIDA : recebe
  PERFIL ||--o{ COMENTARIO : escreve
  SERIE ||--o{ COMENTARIO : recebe
  PERFIL ||--o{ INSCRICAO : faz
  CANAL ||--o{ INSCRICAO : recebe
  PERFIL ||--o{ SALVO : guarda
  SERIE ||--o{ SALVO : esta_em
  PERFIL ||--o{ DENUNCIA : envia
```

## Quem pode o quê

| Tabela | Ler | Alterar |
|---|---|---|
| perfil | dados públicos | só o dono (nunca o próprio papel) |
| canal, série, episódio, prévia | todos | só o criador dono |
| curtida, inscrição | contagens públicas | só quem fez |
| comentário | todos | autor ou moderação |
| salvo | só o dono | só o dono |
| denúncia | só moderação | quem está logado pode criar |
