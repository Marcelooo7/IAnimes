# Segurança e custos

## Segurança
- Ativar RLS em todas as tabelas.
- Só a chave pública (`anon`/`publishable`) pode ir no site. Nunca `service_role`, `secret` ou a senha do banco.
- Conferir limites (tamanho, duração, postagens por dia) no servidor, não só na tela.
- Exibir texto de usuários sempre escapado.

## Responsabilidades
- Termos de uso e política de privacidade (LGPD).
- O criador declara ter direito sobre o que envia.
- Canal para denúncia e remoção de conteúdo.

## Limites do plano gratuito do Supabase
Consultados em 25/12/2026. Confira em https://supabase.com/pricing

| Item | Limite |
|---|---|
| Banco | 500 MB |
| Arquivos | 1 GB |
| Tráfego | 5 GB + 5 GB em cache |
| Tamanho por arquivo | 50 MB |
| Inatividade | projeto pausa após 1 semana |

**Atenção:** o protótipo aceita episódios de até 500 MB, acima do limite gratuito. Para a primeira versão, reduza para 50 MB ou hospede os vídeos em um serviço próprio para isso.
